import { QuartzConfig } from "./quartz/cfg"
import * as Plugin from "./quartz/plugins"

/**
 * Quartz 4.0 Configuration
 *
 * See https://quartz.jzhao.xyz/configuration for more information.
 */
const config: QuartzConfig = {
  configuration: {
    pageTitle: "Josh Lopez — Shop Notes",
    pageTitleSuffix: "",
    enableSPA: true,
    enablePopovers: true,
    analytics: {
      provider: "google", tagId: "G-42C5DP5G8M"
    },
    locale: "en-US",
    baseUrl: "blog.joshuailopez.com",
    ignorePatterns: ["private", "templates", ".obsidian"],
    defaultDateType: "created",
    generateSocialImages: false,
    theme: {
      fontOrigin: "googleFonts",
      cdnCaching: true,
      typography: {
        header: "IBM Plex Sans",
        body: "IBM Plex Sans",
        code: "IBM Plex Mono",
      },
      colors: {
        // "Shop" palette: aluminum grays with a safety-orange accent
        lightMode: {
          light: "#f7f7f5",
          lightgray: "#e2e3e1",
          gray: "#a8abad",
          darkgray: "#44484c",
          dark: "#1f2326",
          secondary: "#b8460f",
          tertiary: "#5d7480",
          highlight: "rgba(184, 70, 15, 0.10)",
          textHighlight: "#ffb35c66",
        },
        darkMode: {
          light: "#17191b",
          lightgray: "#2e3236",
          gray: "#6b7075",
          darkgray: "#d0d3d6",
          dark: "#eceef0",
          secondary: "#ff8a3d",
          tertiary: "#8fa6b2",
          highlight: "rgba(255, 138, 61, 0.12)",
          textHighlight: "#ff8a3d55",
        },
      },
    },
  },
  plugins: {
    transformers: [
      Plugin.FrontMatter(),
      Plugin.CreatedModifiedDate({
        priority: ["frontmatter", "filesystem"],
      }),
      Plugin.SyntaxHighlighting({
        theme: {
          light: "github-light",
          dark: "github-dark",
        },
        keepBackground: false,
      }),
      Plugin.ObsidianFlavoredMarkdown({ enableInHtmlEmbed: false }),
      Plugin.GitHubFlavoredMarkdown(),
      Plugin.TableOfContents(),
      Plugin.CrawlLinks({ markdownLinkResolution: "shortest" }),
      Plugin.Description(),
      Plugin.Latex({ renderEngine: "katex" }),
    ],
    filters: [Plugin.ExplicitPublish()],
    emitters: [
      Plugin.AliasRedirects(),
      Plugin.ComponentResources(),
      Plugin.ContentPage(),
      Plugin.FolderPage(),
      Plugin.TagPage(),
      Plugin.ContentIndex({
        enableSiteMap: true,
        enableRSS: true,
      }),
      Plugin.Assets(),
      Plugin.Static(),
      Plugin.NotFoundPage(),
    ],
  },
}

export default config
