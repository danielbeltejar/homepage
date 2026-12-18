import CertificationCard from "./CertificationCard";
import SectionHeader from './SectionHeader';
import FilterPills from './FilterPills';
import { useFilter } from '../hooks/useFilter';
import { faMicrosoft, faLinux } from '@fortawesome/free-brands-svg-icons';
import { faCertificate, faBridge } from '@fortawesome/free-solid-svg-icons';
import { AnimatePresence, domAnimation, LazyMotion } from 'framer-motion';
import * as m from 'framer-motion/m';

const certifications = [
  {
    icon: faMicrosoft,
    vendor: "Microsoft",
    name: "AZ305 - Microsoft Azure Solutions Architect Expert",
    highlight: true
  },
  {
    icon: faMicrosoft,
    vendor: "Microsoft",
    name: "AZ104 - Microsoft Azure Administrator",
        highlight: true
  },
  {
    icon: faLinux,
    vendor: "Kubernetes",
    name: "CKAD - Certified Kubernetes Application Developer",
        highlight: true

  },
  {
    icon: faLinux,
    vendor: "Kubernetes",
    name: "CKA - Certified Kubernetes Administrator",
        highlight: true

  },
  {
    icon: faCertificate,
    vendor: "Databricks",
    name: "Databricks Fundamentals"
  },
  {
    icon: faBridge,
    vendor: "Cisco",
    name: "CCNA - Introduction to Networks"
  },
  {
    icon: faBridge,
    vendor: "Cisco",
    name: "Cybersecurity Essentials"
  },
  {
    icon: faBridge,
    vendor: "Cisco",
    name: "Introduction to Cybersecurity"
  }
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.2 } }
};

const Certifications = () => {
  const { activeFilter, setActiveFilter, filteredItems, availableFilters } = useFilter(
    certifications,
    'vendor'
  );

  const displayItems = activeFilter === 'all' ? filteredItems.filter(cert => cert.highlight) : filteredItems;

  return (
    <div className='mb-16 p-10 shadow-elevated rounded-2xl inner-glow'>
      <SectionHeader title="Certifications" link="#certifications" />

      <p className="mt-4 mb-10 text-12 text-accent">
        The following certifications demonstrate my expertise and proficiency in various technologies.
      </p>

      <FilterPills
        filters={availableFilters}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
      />

      <div className="h-full flex justify-center w-full">
        <LazyMotion features={domAnimation}>
          <m.div
            className="min-h-[316px] lg:min-h-[188px] grid grid-cols-1 content-start justify-start lg:grid-cols-2 gap-5 w-full"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <AnimatePresence>
              {displayItems.map((cert) => (
                <CertificationCard
                  key={cert.name}
                  {...cert}
                  variants={itemVariants}
                />
              ))}
            </AnimatePresence>
          </m.div>
        </LazyMotion>
      </div>
    </div>
  );
};

export default Certifications;
