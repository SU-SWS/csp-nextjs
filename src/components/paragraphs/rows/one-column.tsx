import Paragraph from "@components/paragraphs/paragraph"
import {ParagraphUnion} from "@lib/gql/__generated__/graphql"
import {LayoutParagraphBehaviors} from "drupal"
import cn from "@lib/utils/className"
import {HTMLAttributes} from "react"

type Props = HTMLAttributes<HTMLDivElement> & {
  items: ParagraphUnion[]
  config?: LayoutParagraphBehaviors["layout_paragraphs"]["config"]
  /**
   * Render background sections with square corners instead of rounded.
   */
  squareCorners?: boolean
  /**
   * Square the bottom corners where this section meets the next one (bottom margin "none").
   */
  squareBottom?: boolean
  /**
   * Square the top corners where the previous section meets this one (its bottom margin "none").
   */
  squareTop?: boolean
}

const OneColumn = ({items, config, squareCorners, squareBottom, squareTop, className, ...props}: Props) => {
  return (
    <div
      {...props}
      className={cn(
        "@container mb-80 h-fit space-y-40",
        {
          "rounded-csp-lg": !!config?.bg_color && !squareCorners,
          "rounded-b-none": !!config?.bg_color && !squareCorners && squareBottom,
          "rounded-t-none": !!config?.bg_color && !squareCorners && squareTop,
          "p-40": !!config?.bg_color,
          "pt-0": config?.top_padding === "none",
          "pt-80": config?.top_padding === "more",
          "mb-0": config?.bottom_margin === "none",
          "mb-6": config?.bottom_margin === "ultra-slim",
          "pb-0": config?.bottom_padding === "none",
          "bg-fog-light": config?.bg_color === "f4f4f4",
          "bg-[#ebeae4]": config?.bg_color === "ebeae5",
          "bg-[#dcecef]": config?.bg_color === "dcecef",
          "bg-[#dcefec]": config?.bg_color === "dcefec",
          "bg-[#f2e8f1]": config?.bg_color === "f2e8f1",
          "bg-[#f7ecde]": config?.bg_color === "f7ecde",
        },
        className
      )}
      data-columns="1"
    >
      {items.map(item => (
        <Paragraph paragraph={item} key={item.uuid} />
      ))}
    </div>
  )
}
export default OneColumn
