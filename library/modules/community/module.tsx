/**
 * Module community: Community, governance, Advisory Board
 *
 * 1.0 workshop deck, v1.0.0 pages 59-64. tools/assemble.py pastes the pages a recipe picks, plus the helpers they use, into
 * slides/<deck>/index.tsx. Kit components (Frame, Header, A, Card, CodeBlock, ...) come from
 * kit/monai-kit.tsx and aren't imported here.
 */
import imgJolley from '@assets/img/quote-matthew-jolley.png';
import pAylward from '@assets/people/stephen-aylward.png';
import pCardoso from '@assets/people/jorge-cardoso.jpg';
import pAzizian from '@assets/people/mahdi-azizian.jpg';
import pErdal from '@assets/people/barbaros-selnur-erdal.jpg';
import pShuaib from '@assets/people/haris-shuaib.jpg';
import pSomasundaram from '@assets/people/elan-somasundaram.jpg';
import pMa from '@assets/people/nic-ma.jpg';
import pKerfoot from '@assets/people/eric-kerfoot.png';
import pLiu from '@assets/people/yun-liu.jpeg';
import pReinke from '@assets/people/annika-reinke.jpg';
import pSudre from '@assets/people/carole-sudre.jpg';
import pRoth from '@assets/people/holger-roth.jpg';
import pYangLi from '@assets/people/yang-li.jpg';
import pFloca from '@assets/people/ralf-floca.png';
import pNadeem from '@assets/people/saad-nadeem.png';
import pHashemian from '@assets/people/bruce-hashemian.jpeg';
import pKalpathy from '@assets/people/jayashree-kalpathy-cramer.jpg';
import pLee from '@assets/people/lee-aaron.png';
import pZephyr from '@assets/people/michael-zephyr.jpg';
import pThathachary from '@assets/people/supriya-thathachary.jpg';
import pKapur from '@assets/people/tina-kapur.jpg';
import pMurray from '@assets/people/ben-murray.png';
import pKirby from '@assets/people/justin-kirby.png';
import pMaierHein from '@assets/people/lena-maier-hein.jpg';
import pBaumgartner from '@assets/people/michael-baumgartner.jpg';
import pDogra from '@assets/people/prerna-dogra.png';
import pOurselin from '@assets/people/sebastien-ourselin.png';
import lNvidia from '@assets/logos/nvidia.png';
import lKcl from '@assets/logos/kcl.png';
import lNih from '@assets/logos/nih-nci.png';
import lMayo from '@assets/logos/mayo-clinic.png';
import lMskcc from '@assets/logos/mskcc.png';
import lStanford from '@assets/logos/stanford.png';
import lDkfz from '@assets/logos/dkfz.png';
import lKitware from '@assets/logos/kitware.png';
import lSiemens from '@assets/logos/siemens.png';
import lMercure from '@assets/logos/mercure.png';
import lGstt from '@assets/logos/guys-and-st-thomas.png';
import lAiCentre from '@assets/logos/aicentre.jpg';
import lMghBwh from '@assets/logos/mgh-bwh.png';
import lUcl from '@assets/logos/ucl.png';
import lVanderbilt from '@assets/logos/vanderbilt.png';
import lWarwick from '@assets/logos/warwick.png';
import lTum from '@assets/logos/tum.png';
import lCas from '@assets/logos/cas.png';
import lFnlcr from '@assets/logos/fnlcr.png';
import lChop from '@assets/img/logo-chop.jpg';

const DividerCommunity: Page = () => (
  <Divider
    num="07"
    title="Community"
    sub="Researchers, developers, clinicians, and institutions build MONAI in public and decide its direction."
    items={['Governance', 'Advisory Board', 'Working groups', 'Institutions', 'Voices', 'Why reuse', 'Tutorials', 'Get started']}
  />
);

DividerCommunity.transition = bloom;

const GovStep = ({ title, sub, d, dark = false }: { title: string; sub: string; d: number; dark?: boolean }) => (
  <A k="pop" d={d} dur={500} style={{ flex: 1, display: 'flex' }}>
    <div
      style={{
        flex: 1,
        height: 150,
        boxSizing: 'border-box',
        padding: '18px 20px',
        borderRadius: 16,
        background: dark ? C.deep : C.white,
        color: dark ? C.white : C.ink,
        border: dark ? 'none' : `2px solid ${C.rule}`,
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        boxShadow: dark ? `0 14px 30px -14px ${C.deep}` : 'none',
      }}
    >
      <div style={{ fontSize: 30, fontWeight: 700, whiteSpace: 'nowrap' }}>{title}</div>
      <div style={{ marginTop: 8, fontSize: 22, lineHeight: 1.3, color: dark ? C.tealSoft : C.muted }}>{sub}</div>
    </div>
  </A>
);

const FacePile = ({ people, size = 64, d = 0 }: { people: string[]; size?: number; d?: number }) => (
  <div style={{ display: 'flex' }}>
    {people.map((p, i) => (
      <div key={p} style={{ marginLeft: i ? -size * 0.28 : 0 }}>
        <A k="pop" d={d + i * 35} dur={400}>
          <Avatar src={p} size={size} ring={C.rule} />
        </A>
      </div>
    ))}
  </div>
);

const BOARD = [pAylward, pCardoso, pAzizian, pFloca, pMurray, pKirby, pMaierHein, pBaumgartner, pDogra, pOurselin, pHashemian, pLee, pReinke, pSudre, pSomasundaram, pKerfoot, pShuaib, pRoth, pKalpathy, pZephyr, pMa, pNadeem, pErdal, pThathachary, pKapur, pYangLi, pLiu];

const Governance: Page = () => (
  <Frame chapter="07 · Community">
    <Header eyebrow="Governance" title="The community helps set the roadmap." sub="Working groups raise priorities, the Advisory Board sets direction, and the work happens in public issues and releases." />
    <Box x={120} y={352} w={1680} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <GovStep d={100} title="Contributors" sub="Developers, researchers, clinicians" />
      <Arrow w={40} color={C.blue} />
      <GovStep d={220} title="Working groups" sub="Eight groups with open calls" />
      <Arrow w={40} color={C.blue} />
      <GovStep d={340} dark title="Advisory Board" sub="Every working-group chair has a seat" />
      <Arrow w={40} color={C.blue} />
      <GovStep d={460} title="Roadmap" sub="Priorities and proposals" />
      <Arrow w={40} color={C.blue} />
      <GovStep d={580} title="Issues + PRs" sub="Public releases" />
    </Box>
    <Box x={120} y={630} w={1680}>
      <A k="fade" d={650}>
        <div style={{ fontSize: 21, fontWeight: 700, letterSpacing: '0.16em', color: C.tealText, marginBottom: 22 }}>THE ADVISORY BOARD</div>
      </A>
      <FacePile people={BOARD} size={84} d={700} />
      <A k="fade" d={1300}>
        <div style={{ marginTop: 30, display: 'flex', gap: 60, fontSize: 26, color: C.soft }}>
          <span>
            <strong style={{ color: C.ink }}>{BOARD.length}</strong> members
          </span>
          <span>
            Chair: <strong style={{ color: C.ink }}>Stephen Aylward</strong>
          </span>
          <span>
            Arbitration Board: <strong style={{ color: C.ink }}>Jorge Cardoso, Mahdi Azizian, Ralf Floca</strong>
          </span>
        </div>
      </A>
    </Box>
    <Source>Board as listed on project-monai.github.io/about, retrieved Dec 11, 2026.</Source>
  </Frame>
);

const BoardMember = ({ src, name, d, size = 104, w = 150 }: { src: string; name: string; d: number; size?: number; w?: number }) => (
  <A k="pop" d={d} dur={450}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
      <Avatar src={src} size={size} ring={C.teal} />
      <div style={{ marginTop: 10, fontSize: 21, fontWeight: 700, lineHeight: 1.2, maxWidth: w }}>{name}</div>
    </div>
  </A>
);

const BoardGroup = ({ label, children, cols }: { label: string; children: ReactNode; cols: number }) => (
  <div>
    <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '0.16em', color: C.tealText, paddingBottom: 10, marginBottom: 16, borderBottom: `2px solid ${C.rule}` }}>{label}</div>
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, rowGap: 20, columnGap: 8 }}>{children}</div>
  </div>
);

const AdvisoryBoard: Page = () => (
  <Frame chapter="07 · Community" tone="tint">
    <Header eyebrow="Advisory Board" title="The people who set MONAI's direction." sub="Leaders from academia, healthcare, and industry, as listed on project-monai.github.io/about on Dec 11, 2026." />
    <Box x={120} y={298} w={1680} style={{ display: 'grid', gridTemplateColumns: '150px 470px 1fr', gap: 36 }}>
      <BoardGroup label="CHAIR" cols={1}>
        <BoardMember d={100} src={pAylward} name="Stephen Aylward" />
      </BoardGroup>
      <BoardGroup label="ARBITRATION BOARD" cols={3}>
        <BoardMember d={160} src={pCardoso} name="Jorge Cardoso" />
        <BoardMember d={200} src={pAzizian} name="Mahdi Azizian" />
        <BoardMember d={240} src={pFloca} name="Ralf Floca" />
      </BoardGroup>
      <BoardGroup label="THOUGHT LEADERS" cols={7}>
        <BoardMember d={300} src={pMurray} name="Ben Murray" />
        <BoardMember d={330} src={pKirby} name="Justin Kirby" />
        <BoardMember d={360} src={pMaierHein} name="Lena Maier‑Hein" />
        <BoardMember d={390} src={pBaumgartner} name="Michael Baumgartner" />
        <BoardMember d={420} src={pDogra} name="Prerna Dogra" />
        <BoardMember d={450} src={pOurselin} name="Sebastien Ourselin" />
        <BoardMember d={480} src={pHashemian} name="Bruce Hashemian" />
      </BoardGroup>
    </Box>
    <Box x={120} y={590} w={1680}>
      <BoardGroup label="WORKING-GROUP CHAIRS" cols={8}>
        <BoardMember size={92} w={200} d={560} src={pErdal} name="Selnur Erdal" />
        <BoardMember size={92} w={200} d={585} src={pShuaib} name="Haris Shuaib" />
        <BoardMember size={92} w={200} d={610} src={pSomasundaram} name="Elan Somasundaram" />
        <BoardMember size={92} w={200} d={635} src={pMa} name="Nic Ma" />
        <BoardMember size={92} w={200} d={660} src={pKerfoot} name="Eric Kerfoot" />
        <BoardMember size={92} w={200} d={685} src={pLiu} name="Yun Liu" />
        <BoardMember size={92} w={200} d={710} src={pReinke} name="Annika Reinke" />
        <BoardMember size={92} w={200} d={735} src={pSudre} name="Carole Sudre" />
        <BoardMember size={92} w={200} d={760} src={pRoth} name="Holger Roth" />
        <BoardMember size={92} w={200} d={785} src={pYangLi} name="Yang Li" />
        <BoardMember size={92} w={200} d={810} src={pNadeem} name="Saad Nadeem" />
        <BoardMember size={92} w={200} d={835} src={pKalpathy} name="Jayashree Kalpathy‑Cramer" />
        <BoardMember size={92} w={200} d={860} src={pLee} name="Aaron Lee" />
        <BoardMember size={92} w={200} d={885} src={pZephyr} name="Michael Zephyr" />
        <BoardMember size={92} w={200} d={910} src={pThathachary} name="Supriya Thathachary" />
        <BoardMember size={92} w={200} d={935} src={pKapur} name="Tina Kapur" />
      </BoardGroup>
    </Box>
  </Frame>
);

const WGCard = ({ name, focus, chairs, people, d }: { name: string; focus: string; chairs: string; people: string[]; d: number }) => (
  <A k="pop" d={d} dur={550}>
    <div style={{ height: 330, boxSizing: 'border-box', padding: '24px 26px', borderRadius: 16, background: C.white, border: `1.5px solid ${C.rule}` }}>
      <div style={{ display: 'flex' }}>
        {people.map((p, i) => (
          <div key={p} style={{ marginLeft: i ? -16 : 0 }}>
            <Avatar src={p} size={100} />
          </div>
        ))}
      </div>
      <div style={{ marginTop: 16, fontSize: 29, fontWeight: 700, lineHeight: 1.2 }}>{name}</div>
      <div style={{ marginTop: 6, fontSize: 22, color: C.muted, lineHeight: 1.35 }}>{focus}</div>
      <div style={{ marginTop: 8, fontSize: 22, color: C.tealText, fontWeight: 700, lineHeight: 1.35 }}>{chairs}</div>
    </div>
  </A>
);

const WorkingGroups: Page = () => (
  <Frame chapter="07 · Community" tone="tint">
    <Header eyebrow="Working groups" title="Anyone can join one of eight working groups." />
    <Box x={120} y={256} w={1680} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
      <WGCard d={100} name="Deploy" focus="Research to clinical production" chairs="Erdal · Shuaib · Somasundaram" people={[pErdal, pShuaib, pSomasundaram]} />
      <WGCard d={160} name="Developers Committee" focus="Code quality + architecture" chairs="Ma · Kerfoot · Liu" people={[pMa, pKerfoot, pLiu]} />
      <WGCard d={220} name="Evaluation + Benchmarking" focus="Guidelines + reproducibility" chairs="Reinke · Sudre" people={[pReinke, pSudre]} />
      <WGCard d={280} name="Data Quality + Federated Learning" focus="Privacy-preserving collaboration" chairs="Roth · Li" people={[pRoth, pYangLi]} />
      <WGCard d={340} name="Human-AI Interaction" focus="Prompting, uncertainty, feedback" chairs="Floca · Nadeem · Hashemian" people={[pFloca, pNadeem, pHashemian]} />
      <WGCard d={400} name="Ophthalmology" focus="AI for eye disease" chairs="Kalpathy-Cramer · Lee" people={[pKalpathy, pLee]} />
      <WGCard d={460} name="Outreach, Adoption + Education" focus="Learning materials, community" chairs="Zephyr · Thathachary · Kerfoot" people={[pZephyr, pThathachary, pKerfoot]} />
      <WGCard d={520} name="Ultrasound" focus="Scalable ultrasound pipelines" chairs="Kapur · Aylward" people={[pKapur, pAylward]} />
    </Box>
    <Source>Chairs as listed on project-monai.github.io/working-groups, retrieved Dec 11, 2026.</Source>
  </Frame>
);

const Institutions: Page = () => (
  <Frame chapter="07 · Community">
    <Header eyebrow="Institutions" title="People at 30+ institutions develop MONAI." sub="They work in government, academia, healthcare, and industry." />
    <Box x={120} y={318} w={1680} style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 20 }}>
      <A k="pop" d={80}><LogoTile src={lNvidia} w={320} /></A>
      <A k="pop" d={110}><LogoTile src={lKcl} w={320} /></A>
      <A k="pop" d={140}><LogoTile src={lNih} w={320} /></A>
      <A k="pop" d={170}><LogoTile src={lMayo} w={320} /></A>
      <A k="pop" d={200}><LogoTile src={lMskcc} w={320} /></A>
      <A k="pop" d={230}><LogoTile src={lStanford} w={320} /></A>
      <A k="pop" d={260}><LogoTile src={lDkfz} w={320} /></A>
      <A k="pop" d={290}><LogoTile src={lKitware} w={320} /></A>
      <A k="pop" d={320}><LogoTile src={lSiemens} w={320} /></A>
      <A k="pop" d={350}><LogoTile src={lGstt} w={320} /></A>
      <A k="pop" d={380}><LogoTile src={lAiCentre} w={320} /></A>
      <A k="pop" d={410}><LogoTile src={lMghBwh} w={320} /></A>
      <A k="pop" d={440}><LogoTile src={lUcl} w={320} /></A>
      <A k="pop" d={470}><LogoTile src={lVanderbilt} w={320} /></A>
      <A k="pop" d={500}><LogoTile src={lWarwick} w={320} /></A>
      <A k="pop" d={530}><LogoTile src={lTum} w={320} /></A>
      <A k="pop" d={560}><LogoTile src={lCas} w={320} /></A>
      <A k="pop" d={590}><LogoTile src={lFnlcr} w={320} /></A>
      <A k="pop" d={620}><LogoTile src={lMercure} w={320} /></A>
      <A k="pop" d={650}><LogoTile src={lChop} w={320} /></A>
    </Box>
    <Source>Logos from project-monai.github.io (CHOP from the 2022 deck). Relationships differ by institution; logos do not imply identical roles or endorsements.</Source>
  </Frame>
);

const Voice = ({ quote, name, role, photo, d }: { quote: string; name: string; role: string; photo: string; d: number }) => (
  <A d={d}>
    <div style={{ height: 560, boxSizing: 'border-box', padding: '34px 34px', borderRadius: 'var(--osd-radius)', background: 'rgba(255,255,255,0.1)', border: '1.5px solid rgba(255,255,255,0.18)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ fontFamily: 'Georgia, serif', fontSize: 110, lineHeight: 0.6, color: C.tealSoft, height: 56 }}>“</div>
      <div style={{ flex: 1, fontSize: 34, fontWeight: 700, lineHeight: 1.32 }}>{quote}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <Avatar src={photo} size={88} ring={C.tealSoft} />
        <div>
          <div style={{ fontSize: 26, fontWeight: 700 }}>{name}</div>
          <div style={{ marginTop: 2, fontSize: 20, lineHeight: 1.35, color: 'rgba(255,255,255,0.75)' }}>{role}</div>
        </div>
      </div>
    </div>
  </A>
);

const Voices: Page = () => (
  <Frame chapter="07 · Community" tone="brand">
    <NetworkField w={1920} h={1080} n={30} seed={77} opacity={0.25} />
    <Header onDark eyebrow="Voices from the community" title="A cardiologist, a physicist and a CTO on MONAI." />
    <Box x={120} y={262} w={1680} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28 }}>
      <Voice d={100} photo={imgJolley} quote="What used to take us years has been accelerated to days." name="Dr. Matthew Jolley" role="Pediatric cardiologist + anesthesiologist · Children's Hospital of Philadelphia" />
      <Voice d={220} photo={pShuaib} quote="MONAI scales AI across the entire medical record and patient pathway." name="Haris Shuaib" role="Medical physicist · Guy's and St Thomas' NHS Foundation Trust" />
      <Voice d={340} photo={pCardoso} quote="As a healthcare OS, MONAI will integrate in every hospital around the world." name="Jorge Cardoso" role="CTO · London AI Centre for Value-Based Healthcare" />
    </Box>
    <Source onDark>Quotes and roles as given in the 2022 MONAI community deck.</Source>
  </Frame>
);

Voices.transition = bloom;

// Variant of DividerCommunity for decks without the walkthroughs: its topic list matches what they include.
const DividerCommunityTour: Page = () => (
  <Divider
    num="07"
    title="Community"
    sub="Researchers, developers, clinicians, and institutions build MONAI in public and decide its direction."
    items={['Governance', 'Working groups', 'Institutions', 'Get started']}
  />
);

DividerCommunityTour.transition = bloom;

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: Community
  DividerCommunity: `The last chapter covers the community and how to get involved.`,
  // Governance
  Governance: `Contributors bring ideas to the working groups, and the groups raise priorities. The Advisory Board sets direction, and every working-group chair has a seat on it. The roadmap then turns into public issues, pull requests, and releases.

The faces along the bottom are the 27 members of the Advisory Board, as the website listed them on December 11, 2026. Stephen Aylward chairs it. The Arbitration Board is Jorge Cardoso and Mahdi Azizian, who chair it, and Ralf Floca.`,
  // Advisory Board
  AdvisoryBoard: `This is the full board, grouped by role: the chair, the Arbitration Board, thought leaders from academia, healthcare, and industry, and the working-group chairs. Jorge Cardoso and Mahdi Azizian chair the Arbitration Board. Ralf Floca sits on it and also co-chairs the Human-AI Interaction group, with Saad Nadeem and Bruce Hashemian. Stephen Aylward co-chairs the Ultrasound group with Tina Kapur, and Eric Kerfoot chairs two groups.

It's a mix of people from NVIDIA, King's College London, DKFZ, Mayo Clinic, MSKCC, NHS trusts, and several universities. The website's About page lists everyone with their roles.`,
  // Working groups
  WorkingGroups: `There are eight working groups: Deploy, the Developers Committee, Evaluation and Benchmarking, Data Quality and Federated Learning, Human-AI Interaction, Ophthalmology, Outreach, Adoption and Education, and Ultrasound. Outreach and Adoption merged with Education in August 2026. Elan Somasundaram, of Cincinnati Children's Hospital, joined the Deploy chairs, and Yang Li, of King's College London, now co-chairs Data Quality and Federated Learning with Holger Roth. Anyone can join any of the groups.

Joining the group that matches your work is the most direct way to influence MONAI.`,
  // Institutions
  Institutions: `People at more than 30 institutions in government, academia, healthcare, and industry develop MONAI.

As the footnote says, these institutions have different roles, and a logo here doesn't mean an endorsement.`,
  // Voices
  Voices: `These three quotes come from the 2022 community deck, and each gives a reason people adopted MONAI.

Matthew Jolley at CHOP says work that used to take his team years now takes days. Haris Shuaib says MONAI scales AI across the medical record and the patient pathway. Jorge Cardoso describes MONAI as a healthcare operating system that will integrate into every hospital.`,
  // Divider: Community (short)
  DividerCommunityTour: `The last chapter covers who builds MONAI and how you can get involved.`,
};
// </notes>
