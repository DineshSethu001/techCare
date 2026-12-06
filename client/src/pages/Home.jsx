import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import Hero from '@/components/home/Hero';
import CategoryCards from '@/components/home/CategoryCards';
import PopularServices from '@/components/home/PopularServices';
import WhyChooseUs from '@/components/home/WhyChooseUs';
import ProcessSteps from '@/components/home/ProcessSteps';
import Testimonials from '@/components/home/Testimonials';
import FaqContact from '@/components/home/FaqContact';

export default function Home() {
  useDocumentTitle();
  return (
    <>
      <Hero />
      <CategoryCards />
      <PopularServices />
      <WhyChooseUs />
      <ProcessSteps />
      <Testimonials />
      <FaqContact />
    </>
  );
}
