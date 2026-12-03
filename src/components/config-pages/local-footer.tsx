import Address from "@components/elements/address"
import Link from "@components/elements/link"
import Wysiwyg from "@components/elements/wysiwyg"
import LockupLogo from "@components/elements/lockup/lockup-logo"
import LockupA from "@components/elements/lockup/lockup-a"
import LockupB from "@components/elements/lockup/lockup-b"
import LockupD from "@components/elements/lockup/lockup-d"
import LockupE from "@components/elements/lockup/lockup-e"
import LockupH from "@components/elements/lockup/lockup-h"
import LockupI from "@components/elements/lockup/lockup-i"
import LockupM from "@components/elements/lockup/lockup-m"
import LockupO from "@components/elements/lockup/lockup-o"
import LockupP from "@components/elements/lockup/lockup-p"
import LockupR from "@components/elements/lockup/lockup-r"
import LockupS from "@components/elements/lockup/lockup-s"
import LockupT from "@components/elements/lockup/lockup-t"
import {HTMLAttributes, JSX} from "react"
import {H2} from "@components/elements/headers"
import TwitterIcon from "@components/elements/icons/TwitterIcon"
import YoutubeIcon from "@components/elements/icons/YoutubeIcon"
import FacebookIcon from "@components/elements/icons/FacebookIcon"
import {Maybe, StanfordBasicSiteSetting, StanfordLocalFooter} from "@lib/gql/__generated__/graphql"
import {buildUrl} from "@lib/utils/utils"
import {getConfigPage, getConfigPageField} from "@lib/gql/gql-queries"
import cn from "@lib/utils/className"
import LinkedInIcon from "@components/elements/icons/LinkedInIcon"
import InstagramIcon from "@components/elements/icons/InstagramIcon"
import BlueSkyIcon from "@components/elements/icons/BlueSkyIcon"
import FlickrIcon from "@components/elements/icons/FlickrIcon"
import GithubIcon from "@components/elements/icons/GithubIcon"
import GoogleScholarIcon from "@components/elements/icons/GoogleScholarIcon"
import MastodonIcon from "@components/elements/icons/MastodonIcon"
import ThreadsIcon from "@components/elements/icons/ThreadsIcon"
import ActionLink from "@components/elements/action-link"
import {UsersIcon} from "@heroicons/react/24/solid"
import Button from "@components/elements/button"
import VimeoIcon from "@components/elements/icons/VimeoIcon"

type Props = HTMLAttributes<HTMLDivElement>

const LocalFooter = async ({...props}: Props) => {
  const localFooterConfig = await getConfigPage<StanfordLocalFooter>("StanfordLocalFooter")
  if (!localFooterConfig?.suFooterEnabled) return

  const siteName =
    (await getConfigPageField<StanfordBasicSiteSetting, StanfordBasicSiteSetting["suSiteName"]>(
      "StanfordBasicSiteSetting",
      "suSiteName"
    )) || "Stanford University"

  const lockupProps = {
    siteName,
    useDefault: localFooterConfig.suLocalFootUseLoc,
    lockupOption: localFooterConfig.suLocalFootLocOp,
    line1: localFooterConfig.suLocalFootLine1,
    line2: localFooterConfig.suLocalFootLine2,
    line3: localFooterConfig.suLocalFootLine3,
    line4: localFooterConfig.suLocalFootLine4,
    line5: localFooterConfig.suLocalFootLine5,
    logoUrl:
      !localFooterConfig.suLocalFootUseLogo && localFooterConfig.suLocalFootLocImg?.url
        ? buildUrl(localFooterConfig.suLocalFootLocImg?.url).toString()
        : undefined,
  }

  return (
    <div {...props} className={cn("local-footer py-50", props.className)}>
      <div className="centered">
        <div className="mb-50 flex items-center justify-between">
          <FooterLockup {...lockupProps} />
          {localFooterConfig.suLocalFootSunetT && (
            <Link
              href="/login"
              className="not-sr-only inline-flex items-center pr-5 text-16 font-normal text-archway no-underline hocus:text-archway-dark hocus:underline [&_svg]:hocus:text-digital-red"
            >
              {localFooterConfig.suLocalFootSunetT} {<UsersIcon width={16} className="ml-5" />}
            </Link>
          )}
        </div>

        <div className="grid justify-between gap-80 md:grid-cols-2 lg:grid-cols-2 [&_a]:font-normal [&_a]:no-underline [&_a]:transition [&_a:focus]:text-black [&_a:focus]:underline [&_a:hover]:text-black [&_a:hover]:underline">
          <div className="flex flex-col gap-80 self-start md:flex-row">
            <div className="max-w-1/2">
              {/* Column 1 */}
              {/* Primary Links */}
              {localFooterConfig.suLocalFootPrimeH && (
                <H2 className="mt-0 font-sans type-1 font-normal uppercase">{localFooterConfig.suLocalFootPrimeH}</H2>
              )}
              {localFooterConfig.suLocalFootPrimary && (
                <ul className="list-unstyled">
                  {localFooterConfig.suLocalFootPrimary.map((link, index) => {
                    if (!link.url) return
                    return (
                      <li key={`footer-primary-link-${index}`} className="m-0 p-0">
                        <Link href={link.url} className="text-16 text-digital-red">
                          {link.title}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              )}

              {/* Address */}
              {localFooterConfig.suLocalFootAddress && (
                <Address {...localFooterConfig.suLocalFootAddress} className="text-16" />
              )}

              {/* First Content block */}
              <Wysiwyg
                html={localFooterConfig.suLocalFootPrCo?.processed}
                className="mt-30 [&_.btn--secondary]:bg-white [&_h2]:type-1 [&_h2]:font-normal [&_h2]:uppercase"
              />
            </div>

            <div className="max-w-1/2">
              {/* Secondary Links */}
              {localFooterConfig.suLocalFootSecondH && (
                <H2 className="mt-0 font-sans type-1 font-normal uppercase">{localFooterConfig.suLocalFootSecondH}</H2>
              )}

              {localFooterConfig.suLocalFootSecond && (
                <ul className="list-unstyled">
                  {localFooterConfig.suLocalFootSecond.map((link, index) => {
                    if (!link.url) return
                    return (
                      <li key={`footer-second-link-${index}`} className="m-0 p-0">
                        <Link href={link.url} className="text-16 text-digital-red">
                          {link.title}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              )}

              {/* Second Content block */}
              <Wysiwyg
                html={localFooterConfig.suLocalFootSeCo?.processed}
                className="mt-30 [&_.btn--secondary]:bg-white [&_h2]:type-1 [&_h2]:font-normal [&_h2]:uppercase"
              />

              {/* Third Content block */}
              <Wysiwyg
                html={localFooterConfig.suLocalFootTr2Co?.processed}
                className="mt-30 [&_.btn--secondary]:bg-white [&_h2]:type-1 [&_h2]:font-normal [&_h2]:uppercase"
              />
            </div>
          </div>

          <div className="justify-self-end">
            <div className="w-full md:max-w-500">
              {(localFooterConfig.suLocalFootFIntro || localFooterConfig.suLocalFootFButton) && (
                <div className="local-footer__signup">
                  {localFooterConfig.suLocalFootFIntro?.processed && (
                    <Wysiwyg
                      html={localFooterConfig.suLocalFootFIntro.processed}
                      className="[&_p]:text-type-1 [&_h2]:!mt-0 [&_h2]:font-sans [&_h2]:uppercase [&_p]:font-serif [&_p]:font-normal"
                    />
                  )}

                  {localFooterConfig.suLocalFootFUrl?.url && (
                    <form
                      action={localFooterConfig.suLocalFootFUrl.url}
                      method={localFooterConfig.suLocalFootFMethod ?? "get"}
                    >
                      <input
                        type="email"
                        name="email"
                        placeholder="Email address"
                        className="rs-mt-0 w-full rounded-xl border border-black-30 bg-white rs-py-0 rs-px-1 text-16 text-black placeholder:text-black-30 focus:border-digital-red focus:outline-hidden"
                        required
                      />

                      {localFooterConfig.suLocalFootFButton && (
                        <Button
                          type="submit"
                          variant="ghost"
                          size="default"
                          className="rs-mt-0 block w-fit text-center transition"
                        >
                          {localFooterConfig.suLocalFootFButton}
                        </Button>
                      )}
                    </form>
                  )}
                </div>
              )}
            </div>
            {localFooterConfig.suLocalFootSocial && (
              <ul className="list-unstyled rs-mt-neg2 flex flex-wrap justify-end gap-7.5">
                {localFooterConfig.suLocalFootSocial.map((link, index) => {
                  if (!link.url) return
                  return (
                    <li key={`footer-social-link-${index}`}>
                      <Link
                        href={link.url}
                        className="block rounded-full border border-transparent p-5 [&_svg]:fill-csp-dark-66 hocus:[&_svg]:fill-csp-digital-red-dark"
                      >
                        <SocialIcon url={link.url} />
                        <span className="sr-only">{link.title}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}

            {/* Action Links */}
            {localFooterConfig.suLocalFootAction && (
              <ul className="list-unstyled">
                {localFooterConfig.suLocalFootAction.map((link, index) => {
                  if (!link.url) return
                  return (
                    <li key={`footer-action-link-${index}`} className="m-0 p-0">
                      <ActionLink href={link.url} className="text-16 text-digital-red">
                        {link.title}
                      </ActionLink>
                    </li>
                  )
                })}
              </ul>
            )}

            <Wysiwyg
              html={localFooterConfig.suLocalFootTrCo?.processed}
              className="mt-30 [&_.btn--secondary]:bg-white [&_h2]:font-normal [&_h2]:uppercase"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

const SocialIcon = ({url}: {url: string}) => {
  if (url.includes("twitter.com") || url.includes("x.com")) return <TwitterIcon />
  if (url.includes("youtube.com")) return <YoutubeIcon />
  if (url.includes("facebook")) return <FacebookIcon />
  if (url.includes("linkedin")) return <LinkedInIcon />
  if (url.includes("instagram")) return <InstagramIcon />
  if (url.includes("bsky")) return <BlueSkyIcon />
  if (url.includes("google")) return <GoogleScholarIcon />
  if (url.includes("github")) return <GithubIcon />
  if (url.includes("flickr")) return <FlickrIcon />
  if (url.includes("mastodon")) return <MastodonIcon />
  if (url.includes("threads")) return <ThreadsIcon />
  if (url.includes("youtube")) return <YoutubeIcon />
  if (url.includes("vimeo")) return <VimeoIcon />

  console.warn("Social link icon not supported: " + url)
  return null
}

export interface FooterLockupProps {
  useDefault?: Maybe<boolean>
  siteName?: Maybe<string>
  lockupOption?: Maybe<string>
  line1?: Maybe<string>
  line2?: Maybe<string>
  line3?: Maybe<string>
  line4?: Maybe<string>
  line5?: Maybe<string>
  logoUrl?: Maybe<string>
}

const FooterLockup = ({useDefault = true, siteName, lockupOption, ...props}: FooterLockupProps): JSX.Element => {
  const lockupProps = {
    ...props,
  }

  lockupOption = useDefault ? "default" : lockupOption

  switch (lockupOption) {
    case "none":
      return (
        <div className="py-20">
          <Link href="/" className="flex flex-col gap-6 no-underline lg:flex-row" aria-label="Home">
            <LockupLogo {...lockupProps} />
          </Link>
        </div>
      )

    case "a":
      return <LockupA {...lockupProps} />

    case "b":
      return <LockupB {...lockupProps} />

    case "d":
      return <LockupD {...lockupProps} />

    case "e":
      return <LockupE {...lockupProps} />

    case "h":
      return <LockupH {...lockupProps} />

    case "i":
      return <LockupI {...lockupProps} />

    case "m":
      return <LockupM {...lockupProps} />

    case "o":
      return <LockupO {...lockupProps} />

    case "p":
      return <LockupP {...lockupProps} />

    case "r":
      return <LockupR {...lockupProps} />

    case "s":
      return <LockupS {...lockupProps} />

    case "t":
      return <LockupT {...lockupProps} />
  }

  return (
    <div className="py-20">
      <Link href="/" className="flex flex-col gap-6 no-underline lg:flex-row">
        <LockupLogo {...lockupProps} />

        <div className="w-px shrink-0 bg-black" />
        <div className="type-2 leading-none font-normal text-black">{siteName || "University"}</div>
      </Link>
    </div>
  )
}
export default LocalFooter
