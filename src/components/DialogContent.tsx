import { ModelGallery } from './ModelGallery';
import { ArrowRight } from 'runeicons-react/icons/ArrowRight';
import { SearchDialog } from './SearchDialog';
import { imagePath, officialSite, partnershipUrl, statusLabel, researchDate, sources, type PipelineMedicine } from '../sanofi-content';
import type { ActiveDialog } from '../dialog-state';

const countries = [
  ['Global, English', officialSite + '/en'],
  ['France, Français', 'https://www.sanofi.fr'],
  ['United States, English', 'https://www.sanofi.us'],
  ['United Kingdom, English', 'https://www.sanofi.co.uk'],
  ['Germany, Deutsch', 'https://www.sanofi.de'],
  ['China, 中文', 'https://www.sanofi.cn'],
];

export default function DialogContent({ dialog, onMedicine }: { dialog: ActiveDialog; onMedicine: (medicine: PipelineMedicine) => void }) {
  switch (dialog.kind) {
    case 'gallery': return <ModelGallery initial={dialog.model} />;
    case 'search': return <SearchDialog onMedicine={onMedicine} />;
    case 'medicine': {
      const { medicine } = dialog;
      return <>
        <h2>{medicine.name}</h2>
        <p className="dialog-subtitle">{medicine.generic}</p>
        <p className="medicine-status">{medicine.area} · {statusLabel(medicine)}</p>
        <h3>{medicine.mechanism}</h3>
        <p>{medicine.description}</p>
        <dl className="clinical-facts">
          <div><dt>Condition</dt><dd>{medicine.condition}</dd></div>
          <div><dt>Related study</dt><dd><a href={'https://clinicaltrials.gov/study/' + medicine.trial} target="_blank" rel="noreferrer">{medicine.trial}</a></dd></div>
        </dl>
        <a className="cta button button-purple" href={medicine.source} target="_blank" rel="noreferrer">Read the primary source{medicine.source.endsWith('.pdf') && ' (PDF)'} <ArrowRight size={20} aria-hidden="true" /></a>
        <p className="data-note">Reviewed {researchDate}. This summary is not prescribing information. Refer to local product information for eligibility, indications and safety.</p>
      </>;
    }
    case 'film': return <>
      <h2>Sanofi's Tour de France partnership</h2>
      <video className="film-video" controls autoPlay playsInline poster={imagePath('tour-still.jpg')} aria-label="Sanofi's Tour de France partnership film">
        <source src={imagePath('web-sanofi-tour-de-france-partnership.mp4')} type="video/mp4" />
        <track kind="captions" src="/partnership-captions.vtt" srcLang="en" label="English" default />
      </video>
      <p>Sanofi's white jersey sponsorship of both races begins in 2027.</p>
      <a href={partnershipUrl} target="_blank" rel="noreferrer" className="text-link">Read about the partnership <ArrowRight size={20} aria-hidden="true" /></a>
    </>;
    case 'story': return <>
      <img className="dialog-story-image" src={imagePath(dialog.story.image)} alt={dialog.story.name} width="1920" height="1080" />
      <h2>{dialog.story.name}</h2>
      <p className="dialog-subtitle">{dialog.story.country} · {dialog.story.condition}</p>
      <p>{dialog.story.text}</p>
      <a className="cta button button-purple" href={officialSite + dialog.story.url} target="_blank" rel="noreferrer">Read the full story at Sanofi <ArrowRight size={20} aria-hidden="true" /></a>
      {dialog.story.name !== 'Wei' && <p className="data-note">{dialog.story.name} received compensation for sharing this story. Personal experiences vary.</p>}
    </>;
    case 'countries': return <>
      <h2>Find your local website</h2>
      <p>Medicine information and services differ by country.</p>
      <div className="country-grid">
        {countries.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noreferrer">{name}<ArrowRight size={20} aria-hidden="true" /></a>)}
      </div>
      <a className="text-link" href={officialSite + '/en/contact'} target="_blank" rel="noreferrer">All countries and contacts <ArrowRight size={20} aria-hidden="true" /></a>
    </>;
    case 'about': return <>
      <h2>About this concept</h2>
      <p>Siddid Pandey designed and developed this independent portfolio project. This is not an official Sanofi website.</p>
      <p>This selection of five programs draws on Sanofi publications, clinical study records and product information reviewed on {researchDate}. The pipeline totals come from Sanofi's October 2026 results.</p>
      <p>The 3D immune cell, DNA helix and antibody are original illustrations. They do not simulate biological processes or predict treatment effects.</p>
      <a className="text-link" href={sources.strategy} target="_blank" rel="noreferrer">Sanofi's strategy update <ArrowRight size={20} aria-hidden="true" /></a>
      <a className="text-link" href={officialSite} target="_blank" rel="noreferrer">Visit the official Sanofi website <ArrowRight size={20} aria-hidden="true" /></a>
    </>;
  }
}
