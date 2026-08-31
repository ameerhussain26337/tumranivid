
"use client";

import { FormEvent, useState } from "react";

type YouTubeFormat = {
  type: string;
  format: string;
  filesize: number;
};

type Result = {
  success: boolean;
  platform?: string;
  message: string;
  downloadAvailable?: boolean;
  url?: string;

  data?: {
    id?: string;
    video_id?: string;
    type?: string;
    download_url?: string;
    thumbnail_url?: string;
    thumbnail?: string;
    width?: number;
    height?: number;
    duration?: string | number;
    caption?: string;
    title?: string;
    author?: string;
    author_url?: string;
    formats?: YouTubeFormat[];
  };
};

type DownloadResult = {
  success: boolean;
  message: string;

  data?: {
    video_id?: string;
    duration?: number;
    filename?: string;
    download_url?: string;
    format?: string;
  };
};

const platformInfo: Record<
  string,
  {
    letter: string;
    description: string;
  }
> = {
  TikTok: {
    letter: "T",
    description:
      "Process supported public TikTok video URLs and preview available media.",
  },
  Instagram: {
    letter: "I",
    description:
      "Process supported public Instagram video URLs and preview available media.",
  },
  Facebook: {
    letter: "F",
    description:
      "Process supported public Facebook video URLs and preview available media.",
  },
  YouTube: {
    letter: "Y",
    description:
      "Retrieve available information and supported formats for public YouTube videos.",
  },
};

function formatDuration(duration?: string | number) {
  if (duration === undefined || duration === null) {
    return null;
  }

  const seconds = Number(duration);

  if (!Number.isFinite(seconds)) {
    return String(duration);
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${minutes}:${remainingSeconds
    .toString()
    .padStart(2, "0")}`;
}

function formatFileSize(bytes?: number) {
  if (!bytes || bytes <= 0) {
    return "Unknown size";
  }

  const mb = bytes / (1024 * 1024);

  if (mb < 1) {
    return `${Math.round(bytes / 1024)} KB`;
  }

  return `${mb.toFixed(2)} MB`;
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const [downloadingFormat, setDownloadingFormat] =
    useState<string | null>(null);

  const [downloadResult, setDownloadResult] =
    useState<DownloadResult | null>(null);

  async function handleSubmit(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    const cleanUrl = url.trim();

    if (!cleanUrl) {
      setResult({
        success: false,
        message: "Please paste a video URL first.",
      });

      return;
    }

    setLoading(true);
    setResult(null);
    setDownloadResult(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: cleanUrl,
        }),
      });

      const data = await response.json();
      setResult(data);
    } catch {
      setResult({
        success: false,
        message:
          "Something went wrong. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleYouTubeDownload(
    format: string
  ) {
    if (!result?.url) {
      return;
    }

    setDownloadingFormat(format);
    setDownloadResult(null);

    try {
      const response = await fetch(
        "/api/youtube-download",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            url: result.url,
            format,
          }),
        }
      );

      const data: DownloadResult =
        await response.json();

      setDownloadResult(data);

      if (
        data.success &&
        data.data?.download_url
      ) {
        window.open(
          data.data.download_url,
          "_blank",
          "noopener,noreferrer"
        );
      }
    } catch {
      setDownloadResult({
        success: false,
        message:
          "Unable to generate the download. Please try again.",
      });
    } finally {
      setDownloadingFormat(null);
    }
  }

  const platform = result?.platform
    ? platformInfo[result.platform]
    : null;

  const isYouTube =
    result?.platform === "YouTube";

  const youtubeFormats =
    result?.data?.formats ?? [];

  const videoFormats =
    youtubeFormats.filter(
      (format) => format.type === "video"
    );

  const audioFormats =
    youtubeFormats.filter(
      (format) => format.type === "audio"
    );

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      {/* Navigation */}
      <nav className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <a
            href="/"
            className="text-2xl font-black"
          >
            Tumrani
            <span className="text-indigo-400">
              Vid
            </span>
          </a>

          <div className="hidden gap-7 text-sm text-slate-300 md:flex">
            <a
              href="#about-tool"
              className="transition hover:text-white"
            >
              About
            </a>

            <a
              href="#how"
              className="transition hover:text-white"
            >
              How it works
            </a>

            <a
              href="#platforms"
              className="transition hover:text-white"
            >
              Platforms
            </a>

            <a
              href="#faq"
              className="transition hover:text-white"
            >
              FAQ
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden px-5 py-24 md:py-32">
        <div className="pointer-events-none absolute left-1/2 top-10 h-80 w-80 -translate-x-1/2 rounded-full bg-indigo-600/20 blur-3xl" />

        <div className="relative mx-auto max-w-5xl text-center">
          <div className="mb-6 inline-flex rounded-full border border-indigo-400/20 bg-indigo-500/10 px-4 py-2 text-sm font-semibold text-indigo-300">
            Fast • Simple • Public Content
          </div>

          <h1 className="text-5xl font-black tracking-tight md:text-7xl">
            Social Video
            <span className="block text-indigo-400">
              Processing Tool
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-3xl text-lg leading-8 text-slate-400">
            TumraniVid is a simple web-based utility
            for processing supported public video URLs
            from popular social platforms. Paste a URL
            to check whether supported media information
            is available.
          </p>

          {/* URL Processor */}
          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-10 flex max-w-3xl flex-col gap-3 rounded-3xl border border-white/10 bg-white/5 p-3 shadow-2xl backdrop-blur md:flex-row"
          >
            <input
              type="url"
              required
              value={url}
              onChange={(e) =>
                setUrl(e.target.value)
              }
              placeholder="Paste a public video URL here..."
              aria-label="Video URL"
              className="h-16 flex-1 rounded-2xl border border-white/10 bg-white/10 px-5 text-white outline-none placeholder:text-slate-500 focus:border-indigo-400"
            />

            <button
              type="submit"
              disabled={loading}
              className="h-16 rounded-2xl bg-indigo-500 px-8 font-bold transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Processing..."
                : "Process URL"}
            </button>
          </form>

          <p className="mt-4 text-xs text-slate-500">
            Only public content that you are authorized
            to access or process should be used.
          </p>

          {/* Result */}
          {result && (
            <div className="mx-auto mt-8 max-w-3xl text-left">
              {result.success ? (
                <div className="overflow-hidden rounded-3xl border border-indigo-400/20 bg-white/5">
                  <div className="flex items-center gap-4 border-b border-white/10 p-6">
                    <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-indigo-500/10 text-xl font-black text-indigo-400">
                      {platform?.letter || "V"}
                    </div>

                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-indigo-400">
                        Media Processed
                      </p>

                      <h2 className="mt-1 text-xl font-bold">
                        {result.platform} Content
                      </h2>
                    </div>
                  </div>

                  {isYouTube ? (
                    <div className="p-6">
                      {result.data?.thumbnail && (
                        <img
                          src={result.data.thumbnail}
                          alt={
                            result.data.title ||
                            "Video thumbnail"
                          }
                          className="mx-auto w-full rounded-2xl bg-black object-cover"
                        />
                      )}

                      {result.data?.title && (
                        <h3 className="mt-6 text-2xl font-bold leading-8">
                          {result.data.title}
                        </h3>
                      )}

                      {result.data?.author && (
                        <p className="mt-2 text-sm text-slate-400">
                          By {result.data.author}
                        </p>
                      )}

                      {result.data?.duration !==
                        undefined && (
                        <div className="mt-5 inline-flex rounded-xl border border-white/10 bg-black/20 px-4 py-2 text-sm text-slate-300">
                          Duration:
                          <span className="ml-1 font-semibold text-white">
                            {formatDuration(
                              result.data.duration
                            )}
                          </span>
                        </div>
                      )}

                      <div className="mt-8">
                        <h3 className="text-lg font-bold">
                          Available Video Formats
                        </h3>

                        <p className="mt-1 text-sm leading-6 text-slate-500">
                          Available formats depend on
                          the source video and media
                          provider.
                        </p>

                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                          {videoFormats.map(
                            (format, index) => {
                              const isDownloading =
                                downloadingFormat ===
                                format.format;

                              return (
                                <button
                                  key={`${format.format}-${index}`}
                                  type="button"
                                  disabled={
                                    downloadingFormat !==
                                    null
                                  }
                                  onClick={() =>
                                    handleYouTubeDownload(
                                      format.format
                                    )
                                  }
                                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/20 p-4 text-left transition hover:border-indigo-400/50 hover:bg-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  <div>
                                    <p className="font-bold">
                                      {format.format}
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                      {formatFileSize(
                                        format.filesize
                                      )}
                                    </p>
                                  </div>

                                  <span className="rounded-lg bg-indigo-500 px-3 py-2 text-xs font-bold">
                                    {isDownloading
                                      ? "Preparing..."
                                      : "Download"}
                                  </span>
                                </button>
                              );
                            }
                          )}
                        </div>

                        {videoFormats.length ===
                          0 && (
                          <div className="mt-4 rounded-2xl border border-yellow-400/10 bg-yellow-500/5 p-4 text-sm text-slate-400">
                            No downloadable video
                            formats were returned for
                            this URL.
                          </div>
                        )}
                      </div>

                      {audioFormats.length >
                        0 && (
                        <div className="mt-8">
                          <h3 className="text-lg font-bold">
                            Available Audio
                          </h3>

                          <div className="mt-4">
                            {audioFormats.map(
                              (format, index) => {
                                const isDownloading =
                                  downloadingFormat ===
                                  "audio";

                                return (
                                  <button
                                    key={`audio-${index}`}
                                    type="button"
                                    disabled={
                                      downloadingFormat !==
                                      null
                                    }
                                    onClick={() =>
                                      handleYouTubeDownload(
                                        "audio"
                                      )
                                    }
                                    className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-black/20 p-4 text-left transition hover:border-indigo-400/50 hover:bg-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                                  >
                                    <div>
                                      <p className="font-bold">
                                        Audio
                                      </p>

                                      <p className="mt-1 text-xs text-slate-500">
                                        {formatFileSize(
                                          format.filesize
                                        )}
                                      </p>
                                    </div>

                                    <span className="rounded-lg bg-indigo-500 px-3 py-2 text-xs font-bold">
                                      {isDownloading
                                        ? "Preparing..."
                                        : "Download"}
                                    </span>
                                  </button>
                                );
                              }
                            )}
                          </div>
                        </div>
                      )}

                      {downloadResult && (
                        <div
                          className={`mt-6 rounded-2xl border p-4 ${
                            downloadResult.success
                              ? "border-green-400/20 bg-green-500/5"
                              : "border-red-400/20 bg-red-500/5"
                          }`}
                        >
                          <p
                            className={`text-sm font-semibold ${
                              downloadResult.success
                                ? "text-green-300"
                                : "text-red-300"
                            }`}
                          >
                            {downloadResult.message}
                          </p>

                          {downloadResult.success &&
                            downloadResult.data
                              ?.filename && (
                              <p className="mt-2 text-xs text-slate-500">
                                {
                                  downloadResult
                                    .data.filename
                                }
                              </p>
                            )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-6">
                      {result.data?.download_url ? (
                        <>
                          <video
                            controls
                            playsInline
                            poster={
                              result.data
                                .thumbnail_url
                            }
                            className="mx-auto max-h-[600px] w-full rounded-2xl bg-black"
                            src={
                              result.data.download_url
                            }
                          />

                          <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-4">
                            <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                              {result.data.width &&
                                result.data.height && (
                                <span>
                                  Resolution:{" "}
                                  {result.data.width} ×{" "}
                                  {result.data.height}
                                </span>
                              )}

                              {result.data.type && (
                                <span>
                                  Type:{" "}
                                  {result.data.type}
                                </span>
                              )}

                              {result.data.duration && (
                                <span>
                                  Duration:{" "}
                                  {formatDuration(
                                    result.data.duration
                                  )}
                                </span>
                              )}
                            </div>
                          </div>

                          <a
                            href={`/api/download?url=${encodeURIComponent(
                              result.data.download_url
                            )}`}
                            className="mt-5 flex h-14 w-full items-center justify-center rounded-2xl bg-indigo-500 font-bold transition hover:bg-indigo-400"
                          >
                            Download Video
                          </a>

                          {result.data.caption && (
                            <p className="mt-5 text-sm leading-6 text-slate-400">
                              {result.data.caption}
                            </p>
                          )}
                        </>
                      ) : (
                        <div className="rounded-2xl border border-yellow-400/10 bg-yellow-500/5 p-5">
                          <p className="text-sm leading-6 text-slate-400">
                            The URL was processed, but
                            the media provider did not
                            return a downloadable media
                            URL for this content.
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-3xl border border-red-400/20 bg-red-500/5 p-6">
                  <h2 className="font-bold text-red-200">
                    Unable to process URL
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    {result.message}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* About the tool */}
      <section
        id="about-tool"
        className="border-y border-white/10 bg-white/[0.02] px-5 py-24"
      >
        <div className="mx-auto max-w-4xl">
          <p className="text-sm font-bold uppercase tracking-widest text-indigo-400">
            About TumraniVid
          </p>

          <h2 className="mt-3 text-3xl font-black md:text-4xl">
            A simple tool for working with public
            video URLs
          </h2>

          <div className="mt-8 space-y-5 text-base leading-8 text-slate-400">
            <p>
              TumraniVid is a web-based utility designed
              to make the process of checking supported
              social video URLs simple. Instead of
              installing additional desktop software,
              users can enter a supported public URL
              directly in their browser.
            </p>

            <p>
              The service identifies the supported
              platform and sends the URL to its configured
              media-processing provider. When information
              or media is available, TumraniVid presents
              the returned details in an easy-to-understand
              result area.
            </p>

            <p>
              Availability can vary depending on the
              source platform, video visibility, regional
              restrictions, technical limitations, and
              the response returned by the media provider.
              A successful URL check therefore does not
              guarantee that every video will be
              downloadable.
            </p>
          </div>
        </div>
      </section>

      {/* Platforms */}
      <section
        id="platforms"
        className="px-5 py-24"
      >
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-indigo-400">
              Supported Platforms
            </p>

            <h2 className="mt-3 text-3xl font-black md:text-4xl">
              Check supported public video URLs
            </h2>

            <p className="mx-auto mt-5 max-w-2xl leading-7 text-slate-400">
              TumraniVid currently supports URL
              recognition and processing for the
              following platforms.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(platformInfo).map(
              ([name, info]) => (
                <div
                  key={name}
                  className="rounded-3xl border border-white/10 bg-white/5 p-7 transition hover:-translate-y-1 hover:border-indigo-400/40"
                >
                  <div className="grid h-14 w-14 place-items-center rounded-2xl bg-indigo-500/10 text-xl font-black text-indigo-400">
                    {info.letter}
                  </div>

                  <h3 className="mt-5 text-xl font-bold">
                    {name}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-400">
                    {info.description}
                  </p>

                  <a
                    href={`/${name.toLowerCase()}-video-downloader`}
                    className="mt-5 inline-block text-sm font-bold text-indigo-400 hover:text-indigo-300"
                  >
                    Learn more →
                  </a>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section
        id="how"
        className="border-y border-white/10 bg-white/[0.02] px-5 py-24"
      >
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-bold uppercase tracking-widest text-indigo-400">
            How it works
          </p>

          <h2 className="mt-3 text-4xl font-black">
            Three straightforward steps
          </h2>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              [
                "01",
                "Paste a public URL",
                "Copy the URL of a supported public video and paste it into the processor above.",
              ],
              [
                "02",
                "Process the URL",
                "TumraniVid identifies the supported platform and requests available media information.",
              ],
              [
                "03",
                "Review available media",
                "If supported media is returned, you can review the available information and formats.",
              ],
            ].map(
              ([number, title, description]) => (
                <div
                  key={number}
                  className="rounded-3xl border border-white/10 bg-white/5 p-8"
                >
                  <span className="text-sm font-black text-indigo-400">
                    {number}
                  </span>

                  <h3 className="mt-5 text-2xl font-bold">
                    {title}
                  </h3>

                  <p className="mt-3 leading-7 text-slate-400">
                    {description}
                  </p>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* Public content / responsible use */}
      <section className="px-5 py-24">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-3xl border border-indigo-400/20 bg-indigo-500/5 p-8 md:p-10">
            <p className="text-sm font-bold uppercase tracking-widest text-indigo-400">
              Responsible Use
            </p>

            <h2 className="mt-3 text-3xl font-black">
              Use TumraniVid responsibly
            </h2>

            <div className="mt-6 space-y-4 text-sm leading-7 text-slate-400">
              <p>
                TumraniVid is intended for public and
                authorized content. You should only
                process material when you have the right,
                permission, or other lawful authorization
                to access and use it.
              </p>

              <p>
                Private, restricted, DRM-protected, or
                otherwise inaccessible content is not
                intended to be bypassed through this
                service.
              </p>

              <p>
                Users are responsible for complying with
                the terms of the source platform and all
                applicable copyright and other laws.
                TumraniVid does not claim ownership of
                content processed through the service.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-y border-white/10 bg-white/[0.02] px-5 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-indigo-400">
              What the tool provides
            </p>

            <h2 className="mt-3 text-3xl font-black md:text-4xl">
              Designed for a straightforward experience
            </h2>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[
              [
                "Simple URL processing",
                "Enter a supported public URL without installing a separate application.",
              ],
              [
                "Platform recognition",
                "The service identifies supported TikTok, Instagram, Facebook and YouTube URLs.",
              ],
              [
                "Media information",
                "Where available, results can include thumbnails, titles, duration, resolution and media formats.",
              ],
              [
                "Quality options",
                "For supported YouTube results, available formats can be presented for selection.",
              ],
              [
                "Clear error messages",
                "Unsupported, invalid or unavailable URLs receive an understandable response.",
              ],
              [
                "Browser-based",
                "The interface is designed to work directly in a modern web browser.",
              ],
            ].map(([title, description]) => (
              <div
                key={title}
                className="rounded-2xl border border-white/10 bg-white/5 p-7"
              >
                <h3 className="text-lg font-bold">
                  {title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-400">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        className="px-5 py-24"
      >
        <div className="mx-auto max-w-4xl">
          <p className="text-sm font-bold uppercase tracking-widest text-indigo-400">
            FAQ
          </p>

          <h2 className="mt-3 text-4xl font-black">
            Frequently asked questions
          </h2>

          <div className="mt-10 space-y-5">
            {[
              [
                "What is TumraniVid?",
                "TumraniVid is a browser-based utility that processes supported public social video URLs and displays available media information.",
              ],
              [
                "Which platforms are supported?",
                "TumraniVid currently recognizes TikTok, Instagram, Facebook and YouTube URLs.",
              ],
              [
                "Can I process a private video?",
                "No. Private, restricted or DRM-protected content is not intended to be accessed or bypassed through TumraniVid.",
              ],
              [
                "Why did my URL fail?",
                "A URL can fail because it is invalid, unsupported, private, restricted, unavailable, expired, or because the media provider could not retrieve information from it.",
              ],
              [
                "Will every public video be downloadable?",
                "No. Public availability does not guarantee that media can be retrieved. Results depend on the source platform, the specific URL and technical availability.",
              ],
              [
                "Do I need to install software?",
                "No. TumraniVid is designed as a web-based tool that can be used through a modern browser.",
              ],
              [
                "Does TumraniVid own the videos?",
                "No. TumraniVid does not claim ownership of third-party content processed through the service.",
              ],
              [
                "Can I download copyrighted content?",
                "You should only process or download content when you have the necessary rights or authorization. Users are responsible for complying with copyright law and platform terms.",
              ],
              [
                "Why is a thumbnail or title missing?",
                "The source or media provider may not return every piece of information for every URL. Missing metadata does not necessarily mean the URL is invalid.",
              ],
              [
                "Is the service guaranteed to work with every URL?",
                "No. Social platforms can change their URL structures, access rules and technical systems, so availability may change over time.",
              ],
            ].map(([question, answer]) => (
              <div
                key={question}
                className="rounded-2xl border border-white/10 bg-white/5 p-6"
              >
                <h3 className="font-bold">
                  {question}
                </h3>

                <p className="mt-3 leading-7 text-slate-400">
                  {answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-white/10 px-5 py-20">
        <div className="mx-auto max-w-4xl rounded-3xl border border-indigo-400/20 bg-indigo-500/5 p-8 text-center md:p-12">
          <h2 className="text-3xl font-black md:text-4xl">
            Ready to check a public video URL?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-slate-400">
            Use the processor above to check a
            supported URL and review any available
            media information.
          </p>

          <a
            href="#"
            className="mt-7 inline-flex rounded-xl bg-indigo-500 px-7 py-3 font-bold transition hover:bg-indigo-400"
          >
            Back to processor
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-5 py-12">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
            <div className="max-w-sm">
              <div className="text-xl font-black">
                Tumrani
                <span className="text-indigo-400">
                  Vid
                </span>
              </div>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                A simple browser-based utility for
                processing supported public social video
                URLs.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-bold text-white">
                Information
              </h3>

              <div className="mt-4 flex flex-col gap-3 text-sm text-slate-500">
                <a
                  href="/about"
                  className="hover:text-white"
                >
                  About
                </a>

                <a
                  href="/contact"
                  className="hover:text-white"
                >
                  Contact
                </a>

                <a
                  href="/privacy"
                  className="hover:text-white"
                >
                  Privacy Policy
                </a>

                <a
                  href="/terms"
                  className="hover:text-white"
                >
                  Terms
                </a>

                <a
                  href="/disclaimer"
                  className="hover:text-white"
                >
                  Disclaimer
                </a>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-white">
                Tools
              </h3>

              <div className="mt-4 flex flex-col gap-3 text-sm text-slate-500">
                <a
                  href="/tiktok-video-downloader"
                  className="hover:text-white"
                >
                  TikTok Video
                </a>

                <a
                  href="/instagram-video-downloader"
                  className="hover:text-white"
                >
                  Instagram Video
                </a>

                <a
                  href="/facebook-video-downloader"
                  className="hover:text-white"
                >
                  Facebook Video
                </a>

                <a
                  href="/youtube-video-downloader"
                  className="hover:text-white"
                >
                  YouTube Video
                </a>
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-white/10 pt-6 text-center">
            <p className="text-xs leading-6 text-slate-600">
              © {new Date().getFullYear()} TumraniVid.
              Use the service only for content you are
              authorized to process.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}

