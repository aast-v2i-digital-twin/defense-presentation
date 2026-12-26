import { AgendaFilm, CameraIntroFilm } from './GuideFilms';
import { ArchitectureFilm, StoryFilm, TeamFilm } from './OpeningFilms';
import { ResponseTimeFilm, RoadNumbersFilm, SolutionFilm, TwoViewsFilm, WarraqFilm } from './ProblemFilms';

export function IntroFilm({ id, audience, preview }: { id: string; audience: boolean; preview: boolean }) {
  switch (id) {
    case 'road-story': return <StoryFilm audience={audience} preview={preview} />;
    case 'project-team': return <TeamFilm />;
    case 'road-numbers': return <RoadNumbersFilm />;
    case 'reporting-problem': return <TwoViewsFilm />;
    case 'warraq-timeline': return <WarraqFilm audience={audience} />;
    case 'response-time': return <ResponseTimeFilm />;
    case 'proposed-solution': return <SolutionFilm />;
    case 'agenda': return <AgendaFilm />;
    case 'camera-intro': return <CameraIntroFilm />;
    case 'system-architecture': return <ArchitectureFilm />;
    default: return null;
  }
}
