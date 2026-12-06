import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { categories } from '@/data/categories';
import { servicesByCategory } from '@/data/services';
import { SectionHeading } from '@/components/layout/PageHeader';

export default function CategoryCards() {
  return (
    <section className="container-page py-16 sm:py-20" aria-labelledby="cat-title">
      <SectionHeading
        id="cat-title"
        eyebrow="What we do"
        title="Everything your computers, network and cameras need"
        description="Pick a category to see every service in it, or describe the problem and we will work it out."
      />
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((c) => {
          const Icon = c.icon;
          return (
            <li key={c.slug}>
              <Link
                to={`/services?category=${c.slug}`}
                className="card card-hover group flex h-full flex-col p-6"
              >
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-light text-primary-text transition-colors group-hover:bg-primary group-hover:text-white"
                  aria-hidden="true"
                >
                  <Icon size={24} />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-ink">{c.name}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">{c.blurb}</p>
                <p className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-text">
                  {servicesByCategory(c.id).length} services
                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
