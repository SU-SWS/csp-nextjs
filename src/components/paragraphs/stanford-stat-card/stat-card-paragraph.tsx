import {HtmlHTMLAttributes} from "react"
import {ParagraphStanfordStatCard} from "@lib/gql/__generated__/graphql"
import {H2, H3, H4} from "@components/elements/headers"
import Wysiwyg from "@components/elements/wysiwyg"
import Button from "@components/elements/button"
import ActionLink from "@components/elements/action-link"
import ReverseVisualOrder from "@components/elements/reverse-visual-order"
import ImageCard from "@components/patterns/image-card"
import CountUpNumber from "@components/elements/count-up"
import cn from "@lib/utils/className"
import {getIdFromText} from "@lib/utils/text-tools"

type Props = HtmlHTMLAttributes<HTMLDivElement> & {
  paragraph: ParagraphStanfordStatCard
}
const StatCardParagraph = ({paragraph, ...props}: Props) => {
  const headerTagChoice = (paragraph.suStatHeadlineLvl || "h2").split(".", 2)
  const headerTag = headerTagChoice[0]
  const headerClasses = cn(
    headerTagChoice[1]?.replace(".", " ").replace("su-font-splash", "type-2 font-bold") || undefined,
    {"sr-only": paragraph.suStatHeadingHide}
  )

  let statMatches: RegExpMatchArray | null = null
  let decimalPlaces = 0
  let prefix: string | undefined

  // The stat starts with numbers.
  if (/^[0-9]/.test(paragraph.suStatStat)) {
    statMatches = paragraph.suStatStat.match(/^([0-9.]+)(.*)/)

    if (statMatches && statMatches[1].indexOf(".") > 0) {
      decimalPlaces = statMatches[1].replace(/^.*\./, "").length
    }
  }

  // The stat starts with dollar sign and then numbers.
  if (/^\$[0-9]/.test(paragraph.suStatStat)) {
    prefix = "$"
    statMatches = paragraph.suStatStat.match(/^\$([0-9.]+)(.*)/)
    if (statMatches && statMatches[1].indexOf(".") > 0) {
      decimalPlaces = statMatches[1].replace(/^.*\./, "").length
    }
  }
  const allowTextColors = !paragraph.suStatBgColor?.color || ["f4f4f4"].includes(paragraph.suStatBgColor?.color)
  const whiteText =
    paragraph.suStatBgColor?.color && !["f4f4f4", "e98300", "e04f39"].includes(paragraph.suStatBgColor?.color)
  const transparentButton =
    paragraph.suStatBgColor?.color &&
    ["8c1515", "620059", "007c92", "175e54", "53565a", "544948"].includes(paragraph.suStatBgColor.color)
  const id = headerTag !== "div" ? getIdFromText(paragraph.suStatHeadline) : undefined

  return (
    <ImageCard
      {...props}
      className={cn({
        "text-center xl:max-w-980": paragraph.suStatCentered,
        "text-white [&_a]:text-white": whiteText,
        "bg-black": paragraph.suStatBgColor?.color === "2e2d29",
        "bg-cool-grey": paragraph.suStatBgColor?.color === "53565a",
        "bg-stone-dark": paragraph.suStatBgColor?.color === "544948",
        "bg-cardinal-red": paragraph.suStatBgColor?.color === "8c1515",
        "bg-plum": paragraph.suStatBgColor?.color === "620059",
        "bg-lagunita": paragraph.suStatBgColor?.color === "007c92",
        "bg-palo-alto": paragraph.suStatBgColor?.color === "175e54",
        "bg-poppy": paragraph.suStatBgColor?.color === "e98300",
        "bg-fog-light": paragraph.suStatBgColor?.color === "f4f4f4",
        "bg-spirited": paragraph.suStatBgColor?.color === "e04f39",
      })}
      aria-labelledby={id}
      imageUrl={paragraph.suStatImage?.mediaImage.url}
      imageAlt={paragraph.suStatImage?.mediaImage.alt}
      isArticle={!!paragraph.suStatHeadline && headerTag !== "div"}
      transparentBody={!!paragraph.suStatBgColor?.color}
    >
      <ReverseVisualOrder>
        {paragraph.suStatHeadline && (
          <>
            {headerTag === "h2" && (
              <H2 id={id} className={cn("mb-0", headerClasses)}>
                {paragraph.suStatHeadline}
              </H2>
            )}
            {headerTag === "h3" && (
              <H3 id={id} className={cn("mb-0", headerClasses)}>
                {paragraph.suStatHeadline}
              </H3>
            )}
            {headerTag === "h4" && (
              <H4 id={id} className={cn("mb-0", headerClasses)}>
                {paragraph.suStatHeadline}
              </H4>
            )}
            {headerTag === "div" && <div className={cn("mb-0", headerClasses)}>{paragraph.suStatHeadline}</div>}
          </>
        )}

        <div>
          {paragraph.suStatImage && <div></div>}
          {paragraph.suStatIcon && (
            <div className="block">
              <span
                aria-hidden="true"
                className={cn(`fa-${paragraph.suStatIcon.iconName} ${paragraph.suStatIcon.style} text-60`, {
                  "text-cardinal-red": allowTextColors && paragraph.suStatIconColor?.color === "8c1515",
                  "text-plum": allowTextColors && paragraph.suStatIconColor?.color === "620059",
                  "text-lagunita": allowTextColors && paragraph.suStatIconColor?.color === "007c92",
                  "text-palo-verde-dark": allowTextColors && paragraph.suStatIconColor?.color === "279989",
                  "text-poppy-dark": allowTextColors && paragraph.suStatIconColor?.color === "d1660f",
                  "text-spirited": allowTextColors && paragraph.suStatIconColor?.color === "e04f39",
                })}
              />
            </div>
          )}
          {paragraph.suStatSuperhead && <div className="font-semibold">{paragraph.suStatSuperhead}</div>}
          {statMatches && (
            <CountUpNumber
              end={parseFloat(statMatches[1])}
              prefix={prefix}
              suffix={(statMatches && statMatches[2]) || undefined}
              className={cn("text-40 font-bold @xl:text-50 @2xl:text-60", {
                "text-cardinal-red": allowTextColors && paragraph.suStatStatColor?.color === "8c1515",
                "text-plum": allowTextColors && paragraph.suStatStatColor?.color === "620059",
                "text-lagunita": allowTextColors && paragraph.suStatStatColor?.color === "007c92",
                "text-palo-verde-dark": allowTextColors && paragraph.suStatStatColor?.color === "279989",
                "text-poppy-dark": allowTextColors && paragraph.suStatStatColor?.color === "d1660f",
                "text-spirited": allowTextColors && paragraph.suStatStatColor?.color === "e04f39",
              })}
              decimals={decimalPlaces}
              startOnMount={false}
              enableScrollSpy={true}
              scrollSpyOnce={true}
            />
          )}
        </div>
      </ReverseVisualOrder>
      <Wysiwyg html={paragraph.suStatBody?.processed} />
      {paragraph.suStatButton?.url && (
        <>
          {paragraph.suStatLinkStyle === "button" && (
            <Button
              href={paragraph.suStatButton.url}
              className={cn("rs-mt-2 hocus:border-csp-digital-red-dark", {
                "border-csp-cream/50 bg-transparent text-csp-cream hocus:border-stone hocus:bg-archway-dark":
                  transparentButton,
                "border-csp-digital-red-xdark bg-cardinal-red": !transparentButton,
                "mx-auto": paragraph.suStatCentered,
              })}
            >
              {paragraph.suStatButton.title}
            </Button>
          )}
          {paragraph.suStatLinkStyle !== "button" && (
            <ActionLink
              href={paragraph.suStatButton.url}
              className={cn("rs-mt-2 w-fit items-center font-sans text-18 font-normal no-underline hocus:underline", {
                "text-white hocus:text-white": whiteText,
                "text-archway-dark hocus:text-archway-dark": !whiteText,
                "mx-auto": paragraph.suStatCentered,
              })}
            >
              {paragraph.suStatButton.title}
            </ActionLink>
          )}
        </>
      )}
    </ImageCard>
  )
}
export default StatCardParagraph
