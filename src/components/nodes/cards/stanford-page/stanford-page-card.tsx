import Link from "@components/elements/link"
import {H2, H3} from "@components/elements/headers"
import {HtmlHTMLAttributes} from "react"
import {NodeStanfordPage} from "@lib/gql/__generated__/graphql"
import ImageCard from "@components/patterns/image-card"
import cn from "@lib/utils/className"

type Props = HtmlHTMLAttributes<HTMLDivElement> & {
  node: NodeStanfordPage
  headingLevel?: "h2" | "h3"
}

const StanfordPageCard = ({node, headingLevel, ...props}: Props) => {
  const pageTitleBannerImage =
    node.suPageBanner?.__typename === "ParagraphStanfordPageTitleBanner" &&
    node.suPageBanner.suTitleBannerImage.mediaImage
  const bannerImage =
    node.suPageBanner?.__typename === "ParagraphStanfordBanner" && node.suPageBanner.suBannerImage?.mediaImage
  const image = node.suPageImage?.mediaImage || pageTitleBannerImage || bannerImage || undefined

  const Heading = headingLevel === "h3" ? H3 : H2
  return (
    <ImageCard
      {...props}
      aria-label={node.title}
      imageUrl={image?.url}
      imageAlt={image?.alt}
      isArticle
      className={cn("relative hocus:shadow-md", props.className)}
    >
      <Heading className="mt-0 [&_a]:text-black">
        <Link className="flex after:absolute after:inset-0" href={node.path || "#"}>
          {node.title}
        </Link>
      </Heading>

      {node.suPageDescription && <p className="mb-0">{node.suPageDescription}</p>}
    </ImageCard>
  )
}
export default StanfordPageCard
