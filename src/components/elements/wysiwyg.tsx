import {Table, Thead, Th, Tbody, Tr, Td} from "@components/elements/responsive-tables/tables"
import Link from "@components/elements/link"
import parse, {HTMLReactParserOptions, Element, domToReact, attributesToProps, DOMNode} from "html-react-parser"
import Oembed from "@components/elements/oembed"
import React, {HtmlHTMLAttributes, ImgHTMLAttributes, ReactElement} from "react"
import {H2, H3, H4, H5, H6} from "@components/elements/headers"
import {ChevronRightIcon} from "@heroicons/react/20/solid"
import cn from "@lib/utils/className"
import {Maybe} from "@lib/gql/__generated__/graphql"
import Mathjax from "@components/tools/mathjax"
import Script from "next/script"
import {getIdFromText} from "@lib/utils/text-tools"
import WysiwygImageModal from "@components/elements/wysiwyg-image-modal"

type Props = HtmlHTMLAttributes<HTMLDivElement> & {
  /**
   * HTML string.
   */
  html?: Maybe<string>
  /**
   * Lowercase tag names to keep. Any other tag is stripped, but its contents are kept. When
   * omitted, every tag is kept.
   */
  allowedTags?: Array<string>
}

// Display math ($$...$$) and inline math (\[...\] or \(...\)) both need the mathjax library.
const mathJaxDelimiters = /\$\$[\s\S]*\$\$|\\\[[\s\S]*\\\]|\\\([\s\S]*\\\)/

const Wysiwyg = ({html, allowedTags, className, ...props}: Props): ReactElement | undefined => {
  if (!html) return

  // Remove blank lines, which the parser would otherwise keep as stray whitespace text nodes.
  // Comments need no such treatment because the parser drops comment nodes on its own.
  const cleanHtml = html.replaceAll(/^\s*\n/gm, "")

  return (
    <div className={cn("wysiwyg *:first:mt-0 *:last:mb-0", className)} {...props}>
      {mathJaxDelimiters.test(cleanHtml) && <Mathjax />}
      {convertHtml(cleanHtml, allowedTags)}
    </div>
  )
}

/**
 * Tags rendered by a react component instead of the plain html element.
 *
 * `h1` is deliberately demoted: the page supplies its own h1, so a second one in editor content
 * breaks the heading outline.
 */
const componentMap: Record<string, React.ElementType> = {
  h1: H2,
  h2: H2,
  h3: H3,
  h4: H4,
  h5: H5,
  h6: H6,
  table: Table,
  thead: Thead,
  tbody: Tbody,
  tr: Tr,
  th: Th,
  td: Td,
}

const headingTags = new Set(["h1", "h2", "h3", "h4", "h5", "h6"])

/**
 * Default classes for editor content, with vertical rhythm on Decanter's responsive spacing scale.
 * Applied ahead of the editor's own classes, so a mapped class such as `font-splash` can replace a
 * margin or size here.
 *
 * H2 to H5 take their margins from the heading components. A heading directly under the level
 * above it sits closer; `h1` renders as an h2, so `[h2+&]` also follows a demoted h1.
 */
const blockSpacing: Record<string, string> = {
  p: "max-w-[100ch] text-21 leading-[1.7] rs-mb-2 in-[li]:mb-04em",
  ul: "rs-mb-2",
  ol: "rs-mb-2",
  dl: "rs-mb-2",
  h3: "[h2+&]:rs-mt-1",
  h4: "[h3+&]:rs-mt-1",
  h5: "[h4+&]:rs-mt-1",
  h6: "rs-mt-2 rs-mb-0 [h5+&]:rs-mt-1",
}

/**
 * Underline styles and chevron icon sizes for editor headings that contain a link.
 */
const linkedHeadingStyles: Record<string, {heading: string; icon: string}> = {
  h2: {heading: "hocus:decoration-[.25rem] hocus:underline-offset-[.4rem]", icon: "h-50"},
  h3: {heading: "hocus:decoration-[.25rem] hocus:underline-offset-[.4rem]", icon: "h-40"},
  h4: {heading: "hocus:decoration-[.15rem] hocus:underline-offset-[.2rem]", icon: "h-35"},
  h5: {heading: "hocus:decoration-[.15rem] hocus:underline-offset-[.2rem]", icon: "h-30"},
  h6: {heading: "hocus:decoration-[.15rem] hocus:underline-offset-[.2rem]", icon: "h-30"},
}

const hasLink = (children: React.ReactNode): boolean => {
  return React.Children.toArray(children).some(child => React.isValidElement(child) && child.type === Link)
}

/**
 * Tags that must never be given children.
 * @see https://developer.mozilla.org/en-US/docs/Glossary/Void_element
 */
const voidTags = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "source",
  "track",
  "wbr",
])

/**
 * Tags that carry code rather than content, so stripping one has to take its children with it.
 * Unwrapping them instead would print the javascript/css into the page as visible text.
 */
const strippedWithContents = new Set(["script", "style", "iframe", "object", "embed", "noscript", "template"])

/**
 * Text of a node and all of its descendants. Used for heading anchor ids.
 */
const textContent = (node: Element): string =>
  node.children
    .map(child => {
      if (child instanceof Element) return textContent(child)
      return "data" in child && child.type !== "comment" ? child.data : ""
    })
    .join("")

/**
 * React props for a dom node: drupal classes translated to tailwind, editor bookkeeping removed.
 *
 * `className` is merged ahead of the node's own classes so that author classes win a conflict.
 */
const getNodeProps = (node: Element, className?: string) => {
  const props = attributesToProps(node.attribs)

  const classes = cn(className, fixClasses(props.className, node.name))
  if (classes) props.className = classes
  else delete props.className

  delete props["data-entity-substitution"]
  delete props["data-entity-type"]
  delete props["data-entity-uuid"]

  return props
}

/**
 * Build the parser options.
 *
 * `allowedTags` is a lowercase tag name allowlist. When omitted, every tag is kept. When provided,
 * any other tag is removed but its children are still rendered, so text inside an unwanted wrapper
 * survives the strip.
 */
const createOptions = (allowedTags?: Array<string>): HTMLReactParserOptions => {
  const allowed = allowedTags ? new Set(allowedTags.map(tag => tag.toLowerCase())) : undefined

  const options: HTMLReactParserOptions = {
    replace: domNode => {
      if (!(domNode instanceof Element)) return

      if (allowed && !allowed.has(domNode.name)) {
        if (strippedWithContents.has(domNode.name)) return <></>
        return <>{domToReact(domNode.children as DOMNode[], options)}</>
      }

      const children = domNode.children as DOMNode[]
      const NodeName: React.ElementType = componentMap[domNode.name] || (domNode.name as React.ElementType)

      switch (domNode.name) {
        case "a": {
          const {href, ...props} = getNodeProps(domNode)
          // Legacy jump targets (`<a id="place"></a>`) carry no href, and a link to "#" would be a
          // tabbable no-op, so leave them as the plain anchors they are.
          if (!href) return <NodeName {...props}>{domToReact(children, options)}</NodeName>

          // Buttons and action links still need the link component for their styles.
          const styledLink = /\b(button|link--action)\b/.test(String(props.className || ""))
          if ((href as string).startsWith("#") && !styledLink) {
            return (
              // font-normal matches the weight the link component gives every other link.
              <a href={href as string} {...props} className={cn("font-normal", props.className as string)}>
                {domToReact(children, options)}
              </a>
            )
          }

          return (
            <Link href={href as string} {...props}>
              {domToReact(children, options)}
            </Link>
          )
        }

        case "div":
        case "article": {
          if (domNode.attribs.class?.includes("media-entity-wrapper")) {
            return cleanMediaMarkup(domNode, options)
          }
          const props = getNodeProps(domNode)
          delete props.role
          return <NodeName {...props}>{domToReact(children, options)}</NodeName>
        }

        case "figure":
          return cleanMediaMarkup(domNode, options)

        case "p":
          return <NodeName {...getNodeProps(domNode, blockSpacing.p)}>{domToReact(children, options)}</NodeName>

        case "script":
          return <Script {...getNodeProps(domNode)}>{domToReact(children, options)}</Script>

        case "h2":
        case "h3":
        case "h4":
        case "h5":
        case "h6": {
          const {heading, icon} = linkedHeadingStyles[domNode.name]
          const props = getNodeProps(domNode, cn(heading, blockSpacing[domNode.name]))
          if (!props.id) {
            const id = getIdFromText(textContent(domNode))
            if (id) props.id = id
          }

          const headingContent = domToReact(children, options)
          return (
            <NodeName {...props} {...(domNode.name === "h2" && {showTopBorder: true})}>
              {headingContent}
              {hasLink(headingContent) && <ChevronRightIcon className={cn("inline fill-digital-red", icon)} />}
            </NodeName>
          )
        }

        // https://v3.tailwindcss.com/docs/preflight#lists-are-unstyled
        case "ul": {
          const marker = cn(blockSpacing.ul, {
            "list-circle": domNode.attribs.type === "circle",
            "list-square": domNode.attribs.type === "square",
          })
          return <NodeName {...getNodeProps(domNode, marker)}>{domToReact(children, options)}</NodeName>
        }

        // https://v3.tailwindcss.com/docs/preflight#lists-are-unstyled
        case "ol": {
          const marker = cn(blockSpacing.ol, {
            "list-lower-alpha": domNode.attribs.type === "a",
            "list-upper-alpha": domNode.attribs.type === "A",
            "list-lower-roman": domNode.attribs.type === "i",
            "list-upper-roman": domNode.attribs.type === "I",
          })
          return <NodeName {...getNodeProps(domNode, marker)}>{domToReact(children, options)}</NodeName>
        }

        case "iframe": {
          const props = getNodeProps(domNode)
          // Embed codes often use `width="100%"`, but the attributes only accept pixel integers. Percentages move to
          // inline styles instead.
          for (const dimension of ["width", "height"]) {
            const value = props[dimension]
            if (typeof value === "string" && value.endsWith("%")) {
              props.style = {...props.style, [dimension]: value}
              delete props[dimension]
            }
          }
          // Obsolete, preflight already removes iframe borders.
          delete props.frameBorder
          return <NodeName {...props}>{domToReact(children, options)}</NodeName>
        }

        case "hr":
          return <NodeName {...getNodeProps(domNode, "border-stone rs-mb-0")} />

        case "pre": {
          const codeStyles =
            "[&_code]:mb-10 [&_code]:block [&_code]:rounded-[0.3rem] [&_code]:border [&_code]:border-black-20 [&_code]:bg-black-10 [&_code]:p-20 [&_code]:text-wrap [&_code]:text-black"
          return <NodeName {...getNodeProps(domNode, codeStyles)}>{domToReact(children, options)}</NodeName>
        }

        default: {
          // Covers `dl` and the demoted `h1`.
          const props = getNodeProps(domNode, blockSpacing[domNode.name])
          if (voidTags.has(domNode.name)) return <NodeName {...props} />

          // Give every editor heading an anchor target, not only the ones whose children parse to a
          // plain string.
          if (headingTags.has(domNode.name) && !props.id) {
            const id = getIdFromText(textContent(domNode))
            if (id) props.id = id
          }

          return <NodeName {...props}>{domToReact(children, options)}</NodeName>
        }
      }
    },
  }

  return options
}

/**
 * Drupal and decanter class names mapped to their tailwind equivalents.
 *
 * Keys are matched after the `su-` prefix is dropped, so `su-intro-text` and `intro-text` both map.
 */
const classMap: Record<string, string> = {
  "text-align-center": "text-center mx-auto",
  "text-align-right": "text-right",
  "align-center": "mx-auto",
  "align-left": "float-left mr-20 mb-20",
  "align-right": "float-right ml-20 mb-20",
  "visually-hidden": "sr-only",
  "font-splash": "type-4 font-normal font-serif rs-mt-2 rs-mb-2",
  "callout-text": "font-normal type-2 font-sans rs-my-2",
  "related-text": "border border-fog-dark rounded-csp-md p-40 font-normal",
  "intro-text": "type-2 font-normal font-sans rs-mb-2",
  "quote-text": "p-[4.8rem] mb-80 type-1 border-l-3 border-fog-dark",
  "drop-cap":
    "type-2 font-normal font-sans first-letter:san-serif first-letter:font-bold first-letter:type-6 first-letter:float-left first-letter:my-5 first-letter:mr-10",
}

/**
 * Paragraph versions of classMap entries. Paragraphs keep their default bottom margin under quote
 * and alignment styles.
 */
const paragraphClassMap: Record<string, string> = {
  "align-left": "float-left mr-20",
  "align-right": "float-right ml-20",
  "quote-text": "p-[4.8rem] type-1 border-l-3 border-fog-dark",
}

const fixClasses = (classes?: string | boolean, tag?: string): string => {
  if (typeof classes !== "string") return ""

  return cn(
    classes
      .split(/\s+/)
      .map(className => className.replace(/^su-/, ""))
      // Tablesaw styled the old drupal tables; the responsive table component handles that now.
      .filter(className => className && !className.startsWith("tablesaw"))
      .map(className => (tag === "p" && paragraphClassMap[className]) || classMap[className] || className)
  )
}

/**
 * Depth first search for the first element matching `match`, starting with `node` itself.
 */
const findElement = (node: Element, match: (node: Element) => boolean): Element | undefined => {
  if (match(node)) return node

  for (const child of node.children) {
    if (child instanceof Element) {
      const found = findElement(child, match)
      if (found) return found
    }
  }
}

const getMediaSrc = (node: Element): string => node.attribs.src || node.attribs["data-src"] || ""

const cleanMediaMarkup = (node: Element, options: HTMLReactParserOptions) => {
  const nodeProps = getNodeProps(node)
  delete nodeProps.role

  // Special handling of Oembeds.
  const oembed = findElement(node, child => getMediaSrc(child).includes("/media/oembed"))
  if (oembed) {
    // Drupal's own params (max_width, max_height, hash) sit alongside the media url in the src, so
    // let the url parser pull out just the one we want.
    const src = new URL(getMediaSrc(oembed), process.env.NEXT_PUBLIC_DRUPAL_BASE_URL || "http://localhost")
    const url = src.searchParams.get("url")
    if (url) return <Oembed url={url} />
  }

  const image = findElement(node, child => child.name === "img")
  if (image) {
    let {src} = image.attribs
    if (!src) return

    if (src.startsWith("/")) src = process.env.NEXT_PUBLIC_DRUPAL_BASE_URL + src

    const {alt} = image.attribs
    const width = image.attribs.width || image.attribs["data-width"]
    const height = image.attribs.height || image.attribs["data-height"]

    const caption = findElement(node, child => child.name === "figcaption")

    // "Modal" view modes wrap the image in a Colorbox link to a larger derivative.
    const colorbox = findElement(node, child => child.name === "a" && /\bcolorbox\b/.test(child.attribs.class || ""))
    let modalHref = colorbox?.attribs.href
    if (modalHref?.startsWith("/")) modalHref = process.env.NEXT_PUBLIC_DRUPAL_BASE_URL + modalHref

    const imageElement = <WysiwygImage src={src} alt={alt} height={height} width={width} />

    if (caption) {
      // `w-fit` shrinks the figure to the image so that the caption wraps at the image width.
      return (
        <figure {...nodeProps} className={cn("w-fit", nodeProps.className)}>
          {modalHref && (
            <WysiwygImageModal href={modalHref} alt={alt}>
              {imageElement}
            </WysiwygImageModal>
          )}
          {!modalHref && imageElement}
          <figcaption className="text-center">{domToReact(caption.children as DOMNode[], options)}</figcaption>
        </figure>
      )
    }

    if (modalHref) {
      // Alignment classes belong on the button so that it floats or centers with the image.
      return (
        <WysiwygImageModal href={modalHref} alt={alt} {...nodeProps}>
          {imageElement}
        </WysiwygImageModal>
      )
    }
    return <WysiwygImage src={src} alt={alt} height={height} width={width} {...nodeProps} />
  }

  const NodeName: React.ElementType = node.name as React.ElementType
  return <NodeName {...nodeProps}>{domToReact(node.children as DOMNode[], options)}</NodeName>
}

/**
 * Plain `<img>` rather than `next/image` on purpose.
 *
 * Editors embed an image *style* derivative, so the file has already been resized by Drupal for
 * the context it appears in. Those urls carry a per-image `?itok=` hash, and Drupal returns 403
 * for a derivative requested without a valid token until the file exists on disk, so the token has
 * to survive to the browser intact. Sending it through the optimizer instead would mean either
 * loosening `images.remotePatterns` to accept any query string or dropping the token, and the
 * remaining win over an already-sized derivative is only the format conversion.
 */
const WysiwygImage = ({
  src,
  alt,
  className,
  ...props
}: ImgHTMLAttributes<HTMLImageElement> & {
  src: string
}) => (
  // eslint-disable-next-line @next/next/no-img-element -- see above
  <img
    src={src.trim()}
    alt={alt || ""}
    loading="lazy"
    decoding="async"
    {...props}
    className={cn("rounded-csp-md", className)}
  />
)

const defaultOptions = createOptions()

/**
 * Turn a Drupal html string into react elements.
 *
 * Use this when the markup has to render without the `wysiwyg` wrapper div, such as inside a
 * heading, a table cell, or a card teaser. Anything that wants the wrapper and its typography
 * should use the `Wysiwyg` component instead.
 *
 * Drupal classes are translated to their tailwind equivalents, editor bookkeeping attributes are
 * dropped, and links, media, tables and headings are swapped for their react components.
 *
 * @param html - Html string from Drupal.
 * @param allowedTags - Lowercase tag names to keep. Any other tag is stripped, but its contents are
 *   kept, so `["strong"]` reduces markup to text plus bold. Tags that hold code instead of content,
 *   like `<script>`, are removed along with their contents. When omitted, every tag is kept.
 */
export const convertHtml = (html?: Maybe<string>, allowedTags?: Array<string>) => {
  return parse(html || "", allowedTags ? createOptions(allowedTags) : defaultOptions)
}
export default Wysiwyg
