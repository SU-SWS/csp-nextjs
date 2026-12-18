import {getConfigPage} from "@lib/gql/gql-queries"
import {Maybe, StanfordBasicSiteSetting} from "@lib/gql/__generated__/graphql"
import Button from "@components/elements/button"
import Link from "@components/elements/link"
import {UserIcon} from "@heroicons/react/20/solid"
import {EnvelopeIcon} from "@heroicons/react/24/outline"

const UtilityNav = async () => {
  const siteSettings = await getConfigPage<StanfordBasicSiteSetting>("StanfordBasicSiteSetting")
  const headerButton = siteSettings?.suSiteHeaderButton
  const headerLinks = siteSettings?.suSiteHeaderLinks
  if (!headerButton && !headerLinks) return

  return (
    <nav aria-label="Site utility navigation" className="mt-10 block md:mt-[1.25rem]">
      <ul className="list-unstyled flex items-center gap-15">
        {headerLinks?.map((link, i) => (
          <li key={`utility-link-${i}`} className="mb-0">
            <Link
              className="text-17 font-normal text-archway-light no-underline hocus:underline [&_svg]:hocus:text-digital-red"
              href={link.url || "#"}
            >
              {link.title}
              <LinkIcon url={link.url || "#"} title={link.title} />
            </Link>
          </li>
        ))}

        {headerButton?.url && (
          <li className="mb-0">
            <Button href={headerButton.url}>{headerButton.title}</Button>
          </li>
        )}
      </ul>
    </nav>
  )
}

const LinkIcon = ({url, title}: {url: string; title?: Maybe<string>}) => {
  const isEmailList = url?.includes("email-list") || title?.toLowerCase().includes("email list")
  if (isEmailList) return <EnvelopeIcon width={16} className="mb-3 ml-5 inline text-stone-dark" />
  return <UserIcon width={16} className="mb-3 ml-5 inline text-stone-dark" />
}
export default UtilityNav
