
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
    details: string;
  }
> = {
  TikTok: {
    letter: "T",
    description: "Process public TikTok video URLs.",
    details:
      "Paste a public TikTok video URL into the tool and check whether the media provider can retrieve the available video.",
  },

  Instagram: {
    letter: "I",
    description: "Process supported public Instagram videos.",
    details:
      "Use a public Instagram video URL. Private, restricted, or inaccessible content is not supported.",
  },

  Facebook: {
    letter: "F",
    description: "Process supported public Facebook videos.",
    details:
      "Submit a public Facebook video URL and receive available media information when the source can be accessed.",
  },

  YouTube: {
    letter: "Y",
    description: "Process supported public YouTube videos.",
    details:
      "Public YouTube URLs can be analyzed for available video information and supported formats.",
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

  const [result, setResult] =
    useState<Result | null>(null);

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
      {/* NAVBAR */}

      <nav className="border-b border-white/10 bg-slate-950/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <a
            href="/"
            className="text-2xl font-black tracking-tight"
          >
            Tumrani
            <span className="text-indigo-400">
              Vid
            </span>
          </a>

          <div className="hidden items-center gap-7 text-sm text-slate-300 md:flex">
            <a
              href="#how"
              className="transition hover:text-white"
            >
              How It Works
            </a>

            <a
              href="#platforms"
              className="transition hover:text-white"
            >
              Platforms
            </a>

            <a
              href="#guide"
              className="transition hover:text-white"
            >
              Guide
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

      {/* HERO */}

      <section className="relative overflow-hidden px-5 py-24 md:py-32">
        <div className="pointer-events-none absolute left-1/2 top-10 h-96 w-96 -translate-x-1/2 rounded-full bg-indigo-600/20 blur-3xl" />

        <div className="relative mx-auto max-w-5xl text-center">
          <div className="mb-7 inline-flex rounded-full border border-indigo-400/20 bg-indigo-500/10 px-4 py-2 text-sm font-semibold text-indigo-300">
            Public content • Simple processing • Easy to use
          </div>

          <h1 className="text-5xl font-black tracking-tight md:text-7xl">
            Social Video
            <span className="block text-indigo-400">
              Downloader
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-3xl text-lg leading-8 text-slate-400 md:text-xl">
            TumraniVid is a simple web utility for
            processing supported public video URLs
            from popular social platforms. Paste a
            URL, let the service analyze the available
            media, and choose an available download
            option.
          </p>

          {/* SEARCH */}

          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-10 flex max-w-4xl flex-col gap-3 rounded-3xl border border-white/10 bg-white/5 p-3 shadow-2xl backdrop-blur md:flex-row"
          >
            <input
              type="url"
              required
              value={url}
              onChange={(e) =>
                setUrl(e.target.value)
              }
              placeholder="Paste a public video URL..."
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

          <p className="mt-4 text-sm text-slate-500">
            Only use content you own or have permission
            to process. Private and restricted content
            is not supported.
          </p>

          {/* RESULT */}

          {result && (
            <div className="mx-auto mt-8 max-w-4xl text-left">
              {result.success ? (
                <div className="overflow-hidden rounded-3xl border border-indigo-400/20 bg-white/5">
                  <div className="flex items-center gap-4 border-b border-white/10 p-6">
                    <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-indigo-500/10 text-xl font-black text-indigo-400">
                      {platform?.letter || "V"}
                    </div>

                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-indigo-400">
                        Processing Complete
                      </p>

                      <h2 className="mt-1 text-xl font-bold">
                        {result.platform} Video
                      </h2>
                    </div>
                  </div>

                  {/* YOUTUBE */}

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

                        {videoFormats.length > 0 ? (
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
                        ) : (
                          <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 p-5 text-sm text-slate-400">
                            No downloadable video
                            formats were returned for
                            this URL.
                          </div>
                        )}
                      </div>

                      {audioFormats.length > 0 && (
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
                                  downloadResult.data
                                    .filename
                                }
                              </p>
                            )}
                        </div>
                      )}
                    </div>
                  ) : (
                    /* OTHER PLATFORMS */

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
                                    {
                                      result.data
                                        .width
                                    }
                                    ×
                                    {
                                      result.data
                                        .height
                                    }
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
                                    result.data
                                      .duration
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
                            The URL was processed, but a
                            downloadable media URL was not
                            returned by the provider.
                            This can happen when the source
                            is unavailable, restricted, or
                            does not expose downloadable
                            media.
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-3xl border border-red-400/20 bg-red-500/5 p-6">
                  <h2 className="font-bold text-red-200">
                    Unable to Process URL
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

      {/* INTRODUCTION */}

      <section
        id="guide"
        className="border-y border-white/10 bg-white/[0.02] px-5 py-24"
      >
        <div className="mx-auto max-w-5xl">
          <p className="text-sm font-bold uppercase tracking-widest text-indigo-400">
            About TumraniVid
          </p>

          <h2 className="mt-3 text-3xl font-black md:text-4xl">
            A straightforward tool for public video URLs
          </h2>

          <div className="mt-8 space-y-5 text-base leading-8 text-slate-400">
            <p>
              TumraniVid is designed to make the process
              of checking supported public video URLs
              simple. Instead of navigating through
              multiple complicated steps, visitors can
              paste a supported URL into one interface
              and see whether available media information
              can be retrieved.
            </p>

            <p>
              The service currently recognizes URLs from
              TikTok, Instagram, Facebook, and YouTube.
              Depending on the source, the returned
              information may include a title, creator,
              thumbnail, duration, resolution, media type,
              or available formats.
            </p>

            <p>
              Availability is determined by the source and
              the authorized media provider used by the
              service. A URL being recognized does not
              guarantee that a downloadable file will be
              available.
            </p>

            <p>
              TumraniVid is intended for public and
              authorized content. Users are responsible
              for making sure that they have the necessary
              rights or permission to process and download
              any media they submit.
            </p>
          </div>
        </div>
      </section>

      {/* PLATFORMS */}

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
              Supported social video sources
            </h2>

            <p className="mx-auto mt-5 max-w-2xl leading-7 text-slate-400">
              Each platform has different availability
              and access rules. TumraniVid only processes
              content that can be accessed through the
              supported provider.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(platformInfo).map(
              ([name, info]) => (
                <article
                  key={name}
                  className="rounded-3xl border border-white/10 bg-white/5 p-7 transition hover:-translate-y-1 hover:border-indigo-400/40"
                >
                  <div className="grid h-14 w-14 place-items-center rounded-2xl bg-indigo-500/10 text-xl font-black text-indigo-400">
                    {info.letter}
                  </div>

                  <h3 className="mt-5 text-xl font-bold">
                    {name}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-slate-400">
                    {info.description}
                  </p>

                  <p className="mt-4 border-t border-white/10 pt-4 text-sm leading-6 text-slate-500">
                    {info.details}
                  </p>
                </article>
              )
            )}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}

      <section
        id="how"
        className="border-y border-white/10 bg-white/[0.02] px-5 py-24"
      >
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-bold uppercase tracking-widest text-indigo-400">
            How It Works
          </p>

          <h2 className="mt-3 text-4xl font-black">
            Three simple steps
          </h2>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                number: "01",
                title: "Paste a URL",
                description:
                  "Copy the URL of a supported public video and paste it into the TumraniVid input field.",
              },
              {
                number: "02",
                title: "Process the URL",
                description:
                  "TumraniVid validates the URL and sends it to the configured media provider to check available information.",
              },
              {
                number: "03",
                title: "Review the result",
                description:
                  "If supported media is available, review the returned information and select an available format.",
              },
            ].map((step) => (
              <article
                key={step.number}
                className="rounded-3xl border border-white/10 bg-white/5 p-8"
              >
                <span className="text-sm font-black text-indigo-400">
                  {step.number}
                </span>

                <h3 className="mt-5 text-2xl font-bold">
                  {step.title}
                </h3>

                <p className="mt-3 leading-7 text-slate-400">
                  {step.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* RESPONSIBLE USE */}

      <section className="px-5 py-24">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-3xl border border-indigo-400/20 bg-indigo-500/5 p-8 md:p-10">
            <p className="text-sm font-bold uppercase tracking-widest text-indigo-400">
              Responsible Use
            </p>

            <h2 className="mt-3 text-3xl font-black">
              Use TumraniVid responsibly
            </h2>

            <div className="mt-6 space-y-4 leading-7 text-slate-400">
              <p>
                TumraniVid is provided as a utility for
                processing publicly accessible content.
                The availability of a URL does not change
                the ownership or copyright status of that
                content.
              </p>

              <p>
                Before downloading or saving a video, make
                sure that you own the content, have
                permission from the copyright holder, or
                otherwise have a lawful right to use it.
              </p>

              <p>
                Do not use the service to access private
                accounts, bypass access restrictions,
                circumvent DRM, or process content that
                you are not authorized to use.
              </p>

              <p>
                Platform names and trademarks belong to
                their respective owners. TumraniVid is an
                independent web utility and is not presented
                as an official service of TikTok, Instagram,
                Facebook, or YouTube.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}

      <section
        id="faq"
        className="border-t border-white/10 bg-white/[0.02] px-5 py-24"
      >
        <div className="mx-auto max-w-4xl">
          <p className="text-sm font-bold uppercase tracking-widest text-indigo-400">
            FAQ
          </p>

          <h2 className="mt-3 text-4xl font-black">
            Frequently asked questions
          </h2>

          <div className="mt-10 space-y-5">
            <article className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-lg font-bold">
                What is TumraniVid?
              </h3>

              <p className="mt-3 leading-7 text-slate-400">
                TumraniVid is a web-based utility that
                analyzes supported public video URLs and
                displays available media information or
                download options when supported.
              </p>
            </article>

            <article className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-lg font-bold">
                Which platforms are supported?
              </h3>

              <p className="mt-3 leading-7 text-slate-400">
                The service currently recognizes TikTok,
                Instagram, Facebook, and YouTube URLs.
                Actual media availability depends on the
                source URL and provider.
              </p>
            </article>

            <article className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-lg font-bold">
                Can I process private videos?
              </h3>

              <p className="mt-3 leading-7 text-slate-400">
                No. TumraniVid is intended for publicly
                accessible and authorized content. Private,
                restricted, DRM-protected, or inaccessible
                content is not supported.
              </p>
            </article>

            <article className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-lg font-bold">
                Why does a supported URL sometimes fail?
              </h3>

              <p className="mt-3 leading-7 text-slate-400">
                A platform can change its URL structure,
                access requirements, media availability,
                or restrictions. The media provider may
                also be unable to retrieve a particular
                piece of content.
              </p>
            </article>

            <article className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-lg font-bold">
                Does processing a URL guarantee a download?
              </h3>

              <p className="mt-3 leading-7 text-slate-400">
                No. URL recognition and media availability
                are separate. A URL may be recognized while
                the provider does not return a downloadable
                media file.
              </p>
            </article>

            <article className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-lg font-bold">
                Is TumraniVid affiliated with social
                platforms?
              </h3>

              <p className="mt-3 leading-7 text-slate-400">
                No. TumraniVid is an independent web
                utility and is not affiliated with or
                endorsed by TikTok, Instagram, Facebook,
                or YouTube.
              </p>
            </article>

            <article className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-lg font-bold">
                What content should I download?
              </h3>

              <p className="mt-3 leading-7 text-slate-400">
                Only process content that you own or have
                permission to use. Users are responsible
                for complying with applicable copyright,
                platform, and other laws.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* FOOTER */}

      <footer className="border-t border-white/10 px-5 py-12">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-10 md:grid-cols-3">
            <div>
              <div className="text-xl font-black">
                Tumrani
                <span className="text-indigo-400">
                  Vid
                </span>
              </div>

              <p className="mt-4 max-w-sm text-sm leading-6 text-slate-500">
                A simple web utility for processing
                supported public social video URLs.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-white">
                Information
              </h3>

              <div className="mt-4 flex flex-col gap-3 text-sm text-slate-500">
                <a
                  href="/about"
                  className="transition hover:text-white"
                >
                  About
                </a>

                <a
                  href="/contact"
                  className="transition hover:text-white"
                >
                  Contact
                </a>

                <a
                  href="/privacy"
                  className="transition hover:text-white"
                >
                  Privacy Policy
                </a>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-white">
                Legal
              </h3>

              <div className="mt-4 flex flex-col gap-3 text-sm text-slate-500">
                <a
                  href="/terms"
                  className="transition hover:text-white"
                >
                  Terms of Use
                </a>

                <a
                  href="/disclaimer"
                  className="transition hover:text-white"
                >
                  Disclaimer
                </a>
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-white/10 pt-6 text-center text-xs leading-6 text-slate-600">
            © {new Date().getFullYear()} TumraniVid.
            All rights reserved. Use the service only
            for content you are authorized to process.
          </div>
        </div>
      </footer>
    </main>
  );
}

