import { useState } from 'react';
import { ArrowRight } from 'runeicons-react/icons/ArrowRight';
import { Plus } from 'runeicons-react/icons/Plus';
import { Minus } from 'runeicons-react/icons/Minus';
import { Model } from '../interactive-art/specimens/Model';
import { officialSite, sources } from '../sanofi-content';

const science = [
  {
    title: 'Immunology',
    text: 'What happens when the immune system attacks healthy tissue? Sanofi studies the signals behind this response to find new ways to treat inflammatory diseases.',
    href: sources.immunology,
    model: 'cell',
  },
  {
    title: 'Rare diseases',
    text: 'A change in a single gene can leave cells without an enzyme they need. Sanofi studies ways to replace missing enzymes in rare inherited diseases.',
    href: officialSite + '/en/our-science/therapeutic-areas/rare-diseases-research-development',
    model: 'dna',
  },
  {
    title: 'Vaccines',
    text: 'Vaccines can help the body make antibodies that recognize a virus. Sanofi studies how to protect people from infections such as flu.',
    href: officialSite + '/en/our-science/therapeutic-areas/vaccines-research-development',
    model: 'antibody',
  },
] as const;

export function ScienceMetrics() {
  const [index, select] = useState(0);
  const [expanded, expand] = useState(true);
  const area = science[index];
  return (
    <section className="wrap" id="science" aria-labelledby="science-title">
      <div className="science-view">
        <div className="topics">
          <h2 id="science-title">Our science</h2>
          {science.map((topic, i) => (
            <div key={topic.title}>
              <button
                aria-expanded={i === index && expanded}
                onClick={() => {
                  expand(i !== index || !expanded);
                  select(i);
                }}
              >
                {topic.title}
                {i === index && expanded ? <Minus /> : <Plus />}
              </button>
              {i === index && expanded && (
                <div className="summary">
                  <p>{topic.text}</p>
                  <a href={topic.href}>
                    Explore {topic.title.toLowerCase()} <ArrowRight size={20} />
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
        <div key={index} className="visual">
          <Model kind={area.model} />
        </div>
      </div>
    </section>
  );
}
