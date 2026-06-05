/**
 * app/api/generate/route.ts
 * ----------------------------------------
 * POST /api/generate
 * 1. 鉴权
 * 2. 接收产品信息
 * 3. 调用 LLM
 * 4. 写入 generations 表
 * 5. 返回结果
 * ----------------------------------------
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateMarketingCopy, type GenerateInput } from "@/lib/llm";
import { checkQuota, FREE_DAILY_LIMIT } from "@/lib/quota";

interface RequestBody extends GenerateInput {
  points?: string[];
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("plan")
      .eq("id", user.id)
      .single();

    const userPlan = profile?.plan || "free";
    const quota = await checkQuota(user.id, userPlan);

    if (!quota.allowed) {
      return NextResponse.json(
        {
          error: `今日已用完 ${FREE_DAILY_LIMIT} 次免费生成额度,升级 Pro 解锁无限`,
          quota,
        },
        { status: 429 }
      );
    }

    const body = (await request.json()) as RequestBody;
    const { productName, productDesc, audience, points, channel, tone } = body;

    if (!productName?.trim() || !productDesc?.trim()) {
      return NextResponse.json(
        { error: "产品名和产品介绍不能为空" },
        { status: 400 }
      );
    }

    if (!channel || !tone) {
      return NextResponse.json(
        { error: "请选择投放渠道和语气风格" },
        { status: 400 }
      );
    }

    const sellingPoints = (points || []).filter((p) => p.trim());

    const input: GenerateInput = {
      productName: productName.trim(),
      productDesc: productDesc.trim(),
      audience: audience?.trim() || "",
      sellingPoints,
      channel,
      tone,
    };

    const { data: pendingRecord, error: insertPendingError } = await supabase
      .from("generations")
      .insert({
        user_id: user.id,
        product_name: input.productName,
        product_desc: input.productDesc,
        audience: input.audience,
        selling_points: input.sellingPoints,
        channel: input.channel,
        tone: input.tone,
        status: "pending",
      })
      .select("id")
      .single();

    if (insertPendingError) {
      console.error("Insert pending failed:", insertPendingError);
    }

    let result;
    try {
      result = await generateMarketingCopy(input);
    } catch (llmError) {
      const errorMsg = llmError instanceof Error ? llmError.message : String(llmError);

      if (pendingRecord?.id) {
        await supabase
          .from("generations")
          .update({ status: "failed", error_message: errorMsg })
          .eq("id", pendingRecord.id);
      }

      return NextResponse.json(
        { error: `生成失败: ${errorMsg}` },
        { status: 500 }
      );
    }

    let savedRecordId = pendingRecord?.id;
    if (pendingRecord?.id) {
      const { error: updateError } = await supabase
        .from("generations")
        .update({
          status: "success",
          result,
        })
        .eq("id", pendingRecord.id);

      if (updateError) {
        console.error("Update success failed:", updateError);
      }
    } else {
      const { data: inserted, error: insertError } = await supabase
        .from("generations")
        .insert({
          user_id: user.id,
          product_name: input.productName,
          product_desc: input.productDesc,
          audience: input.audience,
          selling_points: input.sellingPoints,
          channel: input.channel,
          tone: input.tone,
          status: "success",
          result,
        })
        .select("id")
        .single();

      if (insertError) {
        console.error("Insert success failed:", insertError);
      } else {
        savedRecordId = inserted?.id;
      }
    }

    return NextResponse.json({
      id: savedRecordId,
      result,
    });
  } catch (err) {
    console.error("[/api/generate] unexpected error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "服务器内部错误" },
      { status: 500 }
    );
  }
}
