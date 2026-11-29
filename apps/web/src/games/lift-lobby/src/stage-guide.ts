import { acceptsDistrictFreight, districtJob, DISTRICT_BONUS } from './district-machines';
import { districtFor } from './districts';
import { getStage } from './stages';
import { venueForce } from './venue-forces';

interface GuidePage {
  readonly title: string;
  readonly body: string;
}

interface RouteLesson {
  hazard: string;
  route: GuidePage;
}

const lessons: Readonly<Record<number, RouteLesson>> = {
  1: {
    hazard: 'The lamps beside the bamboo grille warn of a gust. It can push both you and the sofa.\nWait for the wind to ease and the grille to open, or take the wider doorway.',
    route: {
      title: 'Turn the sofa through the doorway',
      body: 'Leave room for the far end. Use the turn buttons to swing the sofa through without knocking the frame.\nFor an extra stamp, face the lorry and throw a carton straight onto the bed.',
    },
  },
  2: {
    hazard: 'The roaster vent can push you into the bean hopper. Step off the arrows when the lamps light.\nClimb to the third-floor exhaust and tap Use empty-handed to stop the vent for 20 seconds.',
    route: {
      title: 'Send the kopi tins down the hoist',
      body: 'The tins start on the striped hoist mark. Tap Use empty-handed at either control, then collect them downstairs.\nTake the dining table through the wide rear lane for a clean delivery.',
    },
  },
  3: {
    hazard: 'The mailroom rollers push you and your parcels. Leave the arrows as the lamps light.\nFor a secret, tap Use empty-handed at the unusual postbox. Use it again at the postmark and at the exit.',
    route: {
      title: 'Bring the postal tote down from the gallery',
      body: 'Take the stairs to the tote. Set each load fully inside the lift, then tap Use empty-handed to follow.\nFor the challenge, send every load through the lift and keep the Throw button untouched.',
    },
  },
  4: {
    hazard: 'The market sweeper pushes you and your crates across its marked lane.\nWait outside the arrows as the lamps light. Cross after the moving head lifts.',
    route: {
      title: 'Clear a path for the chiller',
      body: 'Load the fruit crates first. Before folding the stall, you can throw a crate over the counter for a relay stamp.\nTap Use empty-handed beside the marked stall to fold it, then wheel the chiller through.',
    },
  },
  5: {
    hazard: 'The studio camera rig can shove you and your load into the cable vault.\nWhen its lamps light, clear the track. Cross after the rig finishes its sweep.',
    route: {
      title: 'Open the loading window',
      body: 'Throw light cargo through the striped glass. Tap Use empty-handed at the opening to vault through.\nUse the switch to run the parcel rollers. Carry the cabinet through a doorway for a clean delivery.',
    },
  },
  6: {
    hazard: 'The blower at the floral arch pushes movers and furniture sideways.\nWhen the lamps light, take the piano around the arrows or wait for the gust to end.',
    route: {
      title: 'Load both banquet tables to release the piano',
      body: 'Once both tables are aboard, tap Use empty-handed at the gold latch at the end of the curtain.\nTake the piano through the open stage wing. Clear both ends of the frame for a clean delivery.',
    },
  },
  7: {
    hazard: 'Lightning can push a stationary mover or a load into the inspection pit.\nLeave the marked lane when the lamps light. A fall costs time, then you or your load return to safe ground.',
    route: {
      title: 'Keep the wheels on dry ground',
      body: 'Wheeled loads coast on the wet apron. Take the roofed lane to keep them dry.\nFor a short crossing, tap Use empty-handed at the drain control. The apron stays dry for 12 seconds.',
    },
  },
  8: {
    hazard: 'The scenery can sweep both carriers off the deck. When the lamps light, stand back until the head lifts.\nTry Use empty-handed at the unusual stage door. Use it again at the dragon seal and at the exit.',
    route: {
      title: 'Fetch the Wayang gong and save the sofa for last',
      body: 'Climb either gallery stair for the gong. Drop loads fully inside the lift, then tap Use empty-handed to follow.\nFor the challenge, bring the long sofa aboard last without a hard knock.',
    },
  },
  9: {
    hazard: 'The dish return belt runs toward the tray chute. It can take you and your load over the lip.\nMove off the arrows as the lamps light, or wait until the belt stops.',
    route: {
      title: 'Get the chiller aboard before the steamers',
      body: 'Wheel the chiller via the terrace. Park it past the gold line inside the lorry for an extra stamp.\nWith a parcel, turn past the tray bench and go under the kitchen hatch while it is open.',
    },
  },
  10: {
    hazard: 'The service-yard spray pushes you along the arrows. Leave the lane as the lamps light.\nClimb to the third-floor pump and tap Use empty-handed to stop your crew’s spray for 20 seconds.',
    route: {
      title: 'Pass the crockery chest from the balcony',
      body: 'At the upper chevrons, throw the chest toward the mat. Grip to catch it there, or collect it after it lands.\nTake the washer down the laundry stairs. Deliver the crockery chest last for the challenge.',
    },
  },
};

const grip = 'Move with the stick. Tap Grip / drop beside gold-marked cargo. Tap again with the load fully inside the lorry.';
const handling = 'For heavy loads, grip opposite ends with a partner. A lone mover uses a dolly.';

export function tutorialPages(stageId: number, mode: 'coop' | 'versus' = 'coop'): readonly GuidePage[] {
  const stage = getStage(stageId);
  const lesson = lessons[stage.id];
  if (!lesson) throw Error('Missing tutorial for ' + stage.name);
  const district=districtFor(stage),job=districtJob(stage.id);
  const freightTip=acceptsDistrictFreight(stage.id) ? ' Send light cargo from the mat too.' : '';
  return [
    { title: mode === 'versus' ? 'Race to fill your crew’s lorry' : 'Fill the lorry before time runs out', body: grip + '\n' + handling },
    { title: venueForce(stage).name, body: lesson.hazard },
    lesson.route,
    { title: job.task, body: district.directions + ' · Use to collect +' + String(DISTRICT_BONUS) + '.' + freightTip + '\n' + job.instruction },
  ];
}
