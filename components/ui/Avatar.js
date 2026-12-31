const SIZES = {
    sm: 'size-5 text-[11px]',
    md: 'size-8 text-[13px]',
    lg: 'size-12 text-lg',
};

/** Decorative: the name is always written next to it. */
export default function Avatar({ name, image, size = 'md' }) {
    return (
        <span aria-hidden className={`flex flex-shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-accent/15 font-medium text-brand-accent ${SIZES[size]}`}>
            {image
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={image} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
                : (name?.trim() || '?').charAt(0).toUpperCase()}
        </span>
    );
}
