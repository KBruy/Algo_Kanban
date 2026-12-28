import { FacebookIcon } from '@/shared/icons/FacebookIcon';
import { GithubIcon } from '@/shared/icons/GithubIcon';
import { GlobeIcon } from '@/shared/icons/GlobeIcon';
import { InstagramIcon } from '@/shared/icons/InstagramIcon';
import { LinkedinIcon } from '@/shared/icons/LinkedinIcon';

// Adresy ze strony koła (algo.pwr.edu.pl)
const LINKS = [
  { label: 'Strona koła', href: 'https://algo.pwr.edu.pl', Icon: GlobeIcon },
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/kolo.naukowe.algo',
    Icon: FacebookIcon,
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/kn_algo/',
    Icon: InstagramIcon,
  },
  {
    label: 'LinkedIn',
    href: 'https://linkedin.com/company/ko%C5%82o-naukowe-algo',
    Icon: LinkedinIcon,
  },
  { label: 'GitHub', href: 'https://github.com/KN-Algo', Icon: GithubIcon },
];

// Same ikony; nazwa serwisu jest w aria-label i w dymku po najechaniu
export function SocialLinks() {
  return (
    <nav aria-label="KN Algo w sieci">
      <ul className="flex gap-1">
        {LINKS.map(({ label, href, Icon }) => (
          <li key={href}>
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={label}
              title={label}
              className="inline-flex size-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
            >
              <Icon className="size-4" />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
