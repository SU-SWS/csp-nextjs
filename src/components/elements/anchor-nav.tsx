"use client"

import {HTMLAttributes, useCallback, useEffect, useId, useLayoutEffect, useRef, useState} from "react"
import {ChevronDownIcon} from "@heroicons/react/20/solid"
import cn from "@lib/utils/className"
import useOutsideClick from "@hooks/useOutsideClick"
import OnThisPageIcon from "@components/elements/icons/OnThisPageIcon"
import {useBoolean, useEventListener, useWindowSize} from "usehooks-ts"

type HeadingItem = {
  id: string
  text: string
}

const ANCHOR_NAV_BREAK = 992

type Props = HTMLAttributes<HTMLDivElement> & {
  /**
   * Display links horizontally with overflow into a "More" dropdown.
   */
  horizontal?: boolean
}

const AnchorNav = ({horizontal = false, ...props}: Props) => {
  const [headings, setHeadings] = useState<HeadingItem[]>([])
  const [visibleCount, setVisibleCount] = useState<number | null>(null)
  const {value: overflowOpen, toggle: toggleOverflowOpen, setFalse: closeOverflow} = useBoolean(false)
  const {value: mobileMenuOpen, toggle: toggleMobileMenu, setFalse: closeMobileMenu} = useBoolean(false)

  const mobileButtonRef = useRef<HTMLButtonElement>(null)
  const navRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const overflowContainerRef = useRef<HTMLLIElement>(null)
  const overflowBtnRef = useRef<HTMLButtonElement>(null)
  const itemWidthsRef = useRef<number[]>([])
  // The headings array the stored widths belong to, so a new set of headings triggers a fresh measurement.
  const measuredRef = useRef<HeadingItem[] | null>(null)

  const menuButtonId = useId()
  const menuPanelId = useId()
  const mobilePanelId = useId()

  const {width} = useWindowSize({initializeWithValue: false})

  useOutsideClick(navRef, () => closeMobileMenu())
  useOutsideClick(overflowContainerRef, () => closeOverflow())

  useEventListener("keydown", e => {
    if (e.key !== "Escape") return
    if (overflowOpen) {
      closeOverflow()
      overflowBtnRef.current?.focus()
    }
    if (mobileMenuOpen) {
      closeMobileMenu()
      mobileButtonRef.current?.focus()
    }
  })

  // Scan #page-content for visible h2 elements that have an id attribute and are not opted out
  const scanHeadings = useCallback(() => {
    const pageContent = document.querySelector<HTMLElement>("#main-content")
    if (!pageContent) return
    const elements = pageContent.querySelectorAll<HTMLHeadingElement>("h2[id]")
    const items: HeadingItem[] = Array.from(elements)
      .filter(
        el =>
          !el.closest(".no-anchor, .sr-only") &&
          el.checkVisibility({contentVisibilityAuto: true, opacityProperty: true, visibilityProperty: true})
      )
      .map(el => ({
        id: el.id,
        text: el.textContent?.trim() ?? "",
      }))
    setHeadings(items)
  }, [])

  useEffect(() => {
    scanHeadings() // eslint-disable-line react-hooks/set-state-in-effect
  }, [scanHeadings])

  // Calculate how many items fit in the container width using stored widths
  const calculateOverflow = useCallback(() => {
    if (!horizontal || !navRef.current) return

    const widths = itemWidthsRef.current
    if (widths.length === 0) return

    // clientWidth includes the wrapper's padding (centered-container) and not the nav's border, so measure the
    // space the nav can actually occupy.
    const wrapperStyles = getComputedStyle(navRef.current)
    const navElement = navRef.current.querySelector("nav")
    const navStyles = navElement ? getComputedStyle(navElement) : undefined
    const containerWidth =
      navRef.current.clientWidth -
      parseFloat(wrapperStyles.paddingLeft) -
      parseFloat(wrapperStyles.paddingRight) -
      (navStyles ? parseFloat(navStyles.borderLeftWidth) + parseFloat(navStyles.borderRightWidth) : 0)

    const headingWidth = headingRef.current?.offsetWidth || 0
    const totalItemsWidth = widths.reduce((a, b) => a + b, 0)
    // The "See More" item only takes up room when it shows, but it's always rendered so it can be measured.
    // offsetWidth leaves out its rs-mr-2 margin, so add that. The left margin is auto and only absorbs leftover space.
    const overflowContainer = overflowContainerRef.current
    const overflowMarginRight = overflowContainer ? parseFloat(getComputedStyle(overflowContainer).marginRight) : 0
    const overflowBtnWidth = overflowContainer ? overflowContainer.offsetWidth + overflowMarginRight : 80

    // When everything fits, the list gets rs-pr-2 padding in place of the See More item, the same token as its margin.
    if (headingWidth + totalItemsWidth + overflowMarginRight <= containerWidth) {
      setVisibleCount(null)
      return
    }

    const available = containerWidth - overflowBtnWidth - headingWidth

    let sum = 0
    let count = 0
    for (const width of widths) {
      if (sum + width <= available) {
        sum += width
        count++
      } else {
        break
      }
    }

    setVisibleCount(Math.max(0, count))
  }, [horizontal])

  // Reset, measure and calculate in one step. Measuring needs every item rendered, so if the list is currently
  // sliced, clear the stored widths and render all items; the layout effect below then measures before paint.
  // Wrapped in useCallback so the direct call site in useLayoutEffect isn't a bare setState.
  const measureAndCalculate = useCallback(() => {
    if (!horizontal || !listRef.current || headings.length === 0) return
    // Below the breakpoint the list is the mobile dropdown, so its widths don't apply to the horizontal bar.
    if (window.innerWidth < ANCHOR_NAV_BREAK) return
    const items = Array.from(listRef.current.querySelectorAll<HTMLLIElement>("[data-nav-item]"))

    if (items.length !== headings.length) {
      measuredRef.current = null
      itemWidthsRef.current = []
      setVisibleCount(null)
      return
    }

    const widths = items.map(item => item.offsetWidth)
    // Items measure 0 while the nav is hidden (e.g. during a client-side route transition). Keep nothing stored so
    // the next layout effect or resize measures again instead of trusting empty widths.
    if (widths.every(itemWidth => itemWidth === 0)) {
      measuredRef.current = null
      itemWidthsRef.current = []
      return
    }

    itemWidthsRef.current = widths
    measuredRef.current = headings
    calculateOverflow()
  }, [horizontal, headings, calculateOverflow])

  // Intentionally runs after every render; the guard keeps it to one measurement per set of headings.
  useLayoutEffect(() => {
    if (measuredRef.current === headings) return
    measureAndCalculate()
  })

  // Recalculate on container resize using stored widths, or measure again if there are none yet.
  useEffect(() => {
    if (!horizontal || !navRef.current) return

    const observer = new ResizeObserver(() => {
      if (itemWidthsRef.current.length > 0) calculateOverflow()
      else measureAndCalculate()
    })

    observer.observe(navRef.current)
    return () => observer.disconnect()
    // The nav only mounts once headings are found, so re-run to attach the observer after that.
  }, [horizontal, calculateOverflow, measureAndCalculate])

  // The first measurement can happen with the fallback font, so measure again once web fonts have loaded.
  useEffect(() => {
    if (!horizontal) return
    let cancelled = false
    document.fonts.ready.then(() => {
      if (!cancelled) measureAndCalculate()
    })
    return () => {
      cancelled = true
    }
  }, [horizontal, measureAndCalculate])

  if (headings.length === 0) return null

  const visibleHeadings = visibleCount !== null ? headings.slice(0, visibleCount) : headings
  const overflowHeadings = visibleCount !== null ? headings.slice(visibleCount) : []
  const hasOverflow = !!overflowHeadings.length

  return (
    <div
      ref={navRef}
      {...props}
      className={cn("relative z-2 max-w-10xl text-16 lg:mb-50", {"mt-0 centered mb-12": horizontal}, props.className)}
    >
      <nav
        aria-labelledby="anchor-nav"
        className={cn(
          "relative mx-auto w-fit min-w-xs items-center rounded-csp-sm border border-fog-dark bg-csp-cream font-sans",
          {
            "flex rounded-full": horizontal,
            "lg:mx-0": !horizontal,
          }
        )}
      >
        {width && width < ANCHOR_NAV_BREAK && (
          <button
            ref={mobileButtonRef}
            id="anchor-nav"
            className="no-anchor m-0 flex items-center gap-10 p-12.5 pr-10 text-16 font-normal whitespace-nowrap text-archway-dark hocus:underline"
            aria-expanded={mobileMenuOpen}
            aria-controls={mobilePanelId}
            onClick={toggleMobileMenu}
          >
            <OnThisPageIcon className="w-auto min-w-20 text-black-50" />
            On This Page
            <ChevronDownIcon
              width={24}
              aria-hidden
              className={cn("min-w-24 text-cardinal-red transition-transform duration-150", {
                "rotate-180": mobileMenuOpen,
              })}
            />
          </button>
        )}
        {(!width || width >= ANCHOR_NAV_BREAK) && (
          <div
            ref={headingRef}
            id="anchor-nav"
            className={cn(
              "m-0 flex items-center gap-10 pl-40 text-16 font-normal whitespace-nowrap text-archway-dark",
              {"py-12": horizontal, "rs-pt-1 rs-pb-0 pl-20": !horizontal}
            )}
          >
            <OnThisPageIcon className="w-20 text-black-50" />
            On This Page
          </div>
        )}
        <ul
          ref={listRef}
          id={mobilePanelId}
          className={cn("list-unstyled", {
            "flex flex-row flex-nowrap items-center": horizontal,
            "rs-mb-1": !horizontal,
            "rs-pr-2": horizontal && width && width >= ANCHOR_NAV_BREAK && !hasOverflow,
            hidden: width && width < ANCHOR_NAV_BREAK && !mobileMenuOpen,
            "absolute top-full left-0 z-10 mt-6 block max-h-410 w-fit min-w-sm overflow-y-auto rounded-csp-sm border border-fog-dark bg-csp-cream p-12.5":
              width && width < ANCHOR_NAV_BREAK && mobileMenuOpen,
          })}
        >
          {(width && width < ANCHOR_NAV_BREAK ? headings : visibleHeadings).map(({id, text}) => (
            <li key={id} data-nav-item className={cn("m-0", {"mb-12 ml-0 lg:rs-mr-1 lg:ml-40": !horizontal})}>
              <a
                href={`#${id}`}
                onClick={closeMobileMenu}
                className={cn("nowrap block p-10 font-normal text-cardinal-red no-underline hocus:underline", {
                  "px-10 py-0 whitespace-nowrap": horizontal && width && width >= ANCHOR_NAV_BREAK,
                  "px-10 py-0": !horizontal,
                })}
              >
                {text}
              </a>
            </li>
          ))}

          {/* Overflow button: always rendered when horizontal so its width can be measured; taken out of the row (absolute) when unused. */}
          {horizontal && width && width >= ANCHOR_NAV_BREAK && (
            <li
              ref={overflowContainerRef}
              className={cn("relative my-0 rs-mr-2 ml-auto shrink-0 p-10", {
                "pointer-events-none invisible absolute": !hasOverflow,
              })}
            >
              <button
                ref={overflowBtnRef}
                id={menuButtonId}
                aria-expanded={hasOverflow ? overflowOpen : undefined}
                aria-controls={hasOverflow ? menuPanelId : undefined}
                onClick={toggleOverflowOpen}
                className="flex items-center gap-4 whitespace-nowrap hocus:underline"
              >
                See More
                <ChevronDownIcon
                  width={24}
                  aria-hidden
                  className={cn("text-cardinal-red transition-transform duration-150", {"rotate-180": overflowOpen})}
                />
              </button>

              {width && width >= ANCHOR_NAV_BREAK && hasOverflow && overflowOpen && (
                <ul
                  id={menuPanelId}
                  aria-labelledby={menuButtonId}
                  className="absolute top-full right-0 z-10 m-0 mt-10 max-h-410 w-sm list-none overflow-y-auto rounded-csp-sm border border-fog-dark bg-csp-cream rs-p-1"
                >
                  {overflowHeadings.map(({id, text}) => (
                    <li key={id} className="m-0 px-0 rs-pb-1 last:pb-0">
                      <a
                        href={`#${id}`}
                        onClick={closeOverflow}
                        className={cn("block font-normal text-cardinal-red no-underline hocus:underline")}
                      >
                        {text}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          )}
        </ul>
      </nav>
    </div>
  )
}

export default AnchorNav
