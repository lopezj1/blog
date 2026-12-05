import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"
// @ts-ignore
import script from "./scripts/remark42.inline"

type Options = {
  /** Remark42 server, same as REMARK_URL on the backend, e.g. https://comments.example.com */
  host: string
  /** SITE value the backend was started with */
  siteId: string
}

export default ((opts: Options) => {
  const Remark42: QuartzComponent = ({ displayClass, fileData, cfg }: QuartzComponentProps) => {
    // `comments: false` in frontmatter turns comments off for a page
    const fm = fileData.frontmatter?.comments
    if (typeof fm !== "undefined" && (!fm || fm === "false")) {
      return <></>
    }

    // Key threads on the production URL so local previews and the live site share them
    const pageUrl = `https://${cfg.baseUrl}/${fileData.slug}`

    return (
      <div
        class={classNames(displayClass, "remark42-comments")}
        data-host={opts.host}
        data-site-id={opts.siteId}
        data-page-url={pageUrl}
      ></div>
    )
  }

  Remark42.afterDOMLoaded = script
  Remark42.css = `
.remark42-comments {
  margin-top: 2rem;
}
`

  return Remark42
}) satisfies QuartzComponentConstructor<Options>
