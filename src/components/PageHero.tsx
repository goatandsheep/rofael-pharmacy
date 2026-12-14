import React from 'react';

interface PageHeroProps {
  title: string;
  description: string;
  imageSrc: string;
  imagePosition?: string;
  tone?: 'blue' | 'orange';
}

const PageHero: React.FC<PageHeroProps> = ({
  title,
  description,
  imageSrc,
  imagePosition = 'center',
  tone = 'blue',
}) => {
  const overlay = tone === 'orange'
    ? 'linear-gradient(to right, rgba(154,52,18,.82), rgba(15,23,42,.68), rgba(15,23,42,.76))'
    : 'linear-gradient(to right, rgba(30,64,175,.82), rgba(15,23,42,.68), rgba(15,23,42,.76))';

  return (
    <section
      className="relative isolate overflow-hidden text-white"
      style={{
        backgroundImage: `${overlay}, url("${imageSrc}")`,
        backgroundPosition: imagePosition,
        backgroundSize: 'cover',
      }}
    >
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <h1 className="text-4xl lg:text-5xl font-bold mb-6">{title}</h1>
          <p className="text-xl text-white/90 max-w-3xl mx-auto leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
};

export default PageHero;
