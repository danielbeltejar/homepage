import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';

export default function Icon({ icon, className }: { icon: IconDefinition; className: string }) {
  const [width, height, , , data] = icon.icon;
  return (
    <svg aria-hidden="true" focusable="false" data-prefix={icon.prefix} data-icon={icon.iconName}
      className={`svg-inline--fa fa-${icon.iconName} ${className}`} role="img"
      xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${width} ${height}`}>
      {[data].flat().map((d, index) => <path key={index} fill="currentColor" d={d} />)}
    </svg>
  );
}
