import { NextResponse } from "next/server";
import { client } from "@/sanity/lib/client";
import {
  buildSanityCvDownloadUrl,
  DEFAULT_SITE_SETTINGS,
} from "@/sanity/lib/portfolioData";

export const dynamic = "force-dynamic";

const liveCvQuery = `
  *[_type == "siteSettings" && _id == "siteSettings"][0] {
    "cvFileUrl": cvFile.asset->url,
    "cvFileName": coalesce(cvDownloadFileName, cvFile.asset->originalFilename),
    cvExternalUrl
  }
`;

export async function GET(request: Request) {
  try {
    const data = await client.fetch<{
      cvFileUrl?: string | null;
      cvFileName?: string | null;
      cvExternalUrl?: string | null;
    } | null>(liveCvQuery, {}, { cache: "no-store" });

    const targetUrl =
      buildSanityCvDownloadUrl(data?.cvFileUrl, data?.cvFileName) ||
      data?.cvExternalUrl ||
      new URL(DEFAULT_SITE_SETTINGS.cvUrl, request.url).toString();

    return NextResponse.redirect(targetUrl, {
      status: 307,
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch {
    return NextResponse.redirect(
      new URL(DEFAULT_SITE_SETTINGS.cvUrl, request.url),
      { status: 307 },
    );
  }
}
