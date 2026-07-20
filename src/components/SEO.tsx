import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
    title: string;
    description: string;
    canonical?: string;
    type?: 'website' | 'article';
    image?: string;
    name?: string;
    jsonLd?: Record<string, any>;
}

const SEO: React.FC<SEOProps> = ({
    title,
    description,
    canonical,
    type = 'website',
    image = 'https://www.fragmnt.app/assets/og-image.jpg', // Default OG image
    name = 'Fragmnt',
    jsonLd
}) => {
    const siteUrl = 'https://www.fragmnt.app';
    const normalizeCanonical = (url: string) => url.endsWith('/') ? url : `${url}/`;
    const fullCanonical = canonical
        ? (canonical.startsWith('http') ? normalizeCanonical(canonical) : normalizeCanonical(`${siteUrl}${canonical}`))
        : `${siteUrl}/`;
    const fullImage = image.startsWith('http') ? image : `${siteUrl}${image}`;

    return (
        <Helmet>
            {/* Standard metadata tags */}
            <title>{title} | Fragmnt</title>
            <meta name="description" content={description} />
            <link rel="canonical" href={fullCanonical} />

            {/* Facebook tags */}
            <meta property="og:type" content={type} />
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            <meta property="og:url" content={fullCanonical} />
            <meta property="og:site_name" content={name} />
            <meta property="og:image" content={fullImage} />

            {/* Twitter tags */}
            <meta name="twitter:creator" content={name} />
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content={fullImage} />

            {jsonLd && (
                <script type="application/ld+json">
                    {JSON.stringify(jsonLd)}
                </script>
            )}
        </Helmet>
    );
};

export default SEO;
