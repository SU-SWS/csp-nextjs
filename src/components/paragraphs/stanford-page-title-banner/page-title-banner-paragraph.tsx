import React, {HtmlHTMLAttributes} from "react"
import {ParagraphStanfordPageTitleBanner} from "@lib/gql/__generated__/graphql"
import {H1} from "@components/elements/headers"
import HeroBanner from "@components/patterns/hero-banner"

type Props = HtmlHTMLAttributes<HTMLDivElement> & {
  paragraph: ParagraphStanfordPageTitleBanner
  pageTitle: string
}

const PageTitleBannerParagraph = ({paragraph, pageTitle, ...props}: Props) => {
  return (
    <HeroBanner
      {...props}
      imageUrl={paragraph.suTitleBannerImage?.mediaImage.url}
      imageBlurUrl={paragraph.suTitleBannerImage?.mediaImage.variations?.[0]?.url}
      imageAlt={paragraph.suTitleBannerImage?.mediaImage.alt}
      eagerLoadImage
      overlayPosition="left"
      compact
    >
      <H1 className="order-2 m-0 p-0 font-serif type-5 font-normal text-csp-cream @9xl:my-60">{pageTitle}</H1>
    </HeroBanner>
  )
}
export default PageTitleBannerParagraph
