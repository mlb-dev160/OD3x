import { draftMode } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const disable = searchParams.get("disable") === "1";
  const redirectTo = searchParams.get("path") || "/";
  const safePath = redirectTo.startsWith("/") && !redirectTo.startsWith("//")
    ? redirectTo
    : "/";

  const draft = await draftMode();

  if (disable) {
    draft.disable();
    return NextResponse.redirect(new URL(safePath, request.url));
  }

  // لا نسمح بتفعيل وضع المعاينة إلا لأدمن موثّق من جهة السيرفر
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json(
      { error: "غير مصرّح لك بتفعيل وضع المعاينة." },
      { status: 401 }
    );
  }

  draft.enable();
  return NextResponse.redirect(new URL(safePath, request.url));
}
