import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLink } from '@fortawesome/free-solid-svg-icons';

interface SectionHeaderProps {
    title: string;
    link: string;
    as?: 'h1' | 'h2';
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ title, link, as: Heading = 'h2' }) => {
    const handleClick = () => {
        window.location.href = link;
        navigator.clipboard?.writeText(window.location.href).catch(() => {});
    };

    return (
        <div className="flex flex-row align-middle items-center mt-xs group w-full">
            <a href={link} aria-label={`Link to ${title}`}
                className="text-accent opacity-0 absolute group-hover:opacity-100 focus:opacity-100 transition-opacity duration-300"
                onClick={handleClick}>
                <FontAwesomeIcon icon={faLink} className="h-3 w-auto shrink-0" />
            </a>
            <Heading className="text-accent font-bold text-2xl group-hover:cursor-pointer group-hover:pl-7 group-hover:underline underline-offset-4 transition-all duration-300"
                onClick={handleClick}>{title}</Heading>
        </div>
    );
};

export default SectionHeader;
