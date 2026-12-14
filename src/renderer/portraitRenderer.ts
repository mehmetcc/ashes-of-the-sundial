import React from 'react';

type HairStyle =
  | 'spiky'
  | 'long_braid'
  | 'short_rugged'
  | 'hooded_bob'
  | 'elder_swept'
  | 'archon_slick'
  | 'automaton_crown'
  | 'cosmic_horns'
  | 'bun'
  | 'ranger_cap'
  | 'tinker_wild'
  | 'braid_crown'
  | 'short_parted';

type AccessoryKind =
  | 'solar_scarf'
  | 'ember_brooch'
  | 'steel_pauldron'
  | 'veil_cowl'
  | 'elder_beard'
  | 'void_gem'
  | 'frost_fur'
  | 'solar_visor'
  | 'hourglass_rift'
  | 'smith_apron'
  | 'feather_scarf'
  | 'brass_goggles'
  | 'floral_clasp'
  | 'crescent_circlet'
  | 'steel_gorget'
  | 'spectacles'
  | 'half_mask';

interface PortraitPreset {
  bg1: string;
  bg2: string;
  skin: string;
  hair: string;
  cloak: string;
  accent: string;
  eyeColor: string;
  hairStyle: HairStyle;
  accessory: AccessoryKind;
  scar?: boolean;
}

const PRESETS: Record<string, PortraitPreset> = {
  kaelen: {
    bg1: '#2a2216',
    bg2: '#5c421d',
    skin: '#f0c8a8',
    hair: '#4a3022',
    cloak: '#2a3f66',
    accent: '#eab85c',
    eyeColor: '#8c5a2b',
    hairStyle: 'spiky',
    accessory: 'solar_scarf',
  },
  lyra: {
    bg1: '#2e1616',
    bg2: '#63261d',
    skin: '#f5d3bc',
    hair: '#e6c280',
    cloak: '#8c2d2d',
    accent: '#eb6b40',
    eyeColor: '#2d7a5e',
    hairStyle: 'long_braid',
    accessory: 'ember_brooch',
  },
  bram: {
    bg1: '#152638',
    bg2: '#2c4f6e',
    skin: '#deb08e',
    hair: '#4f3a2e',
    cloak: '#345473',
    accent: '#62c5f2',
    eyeColor: '#37678a',
    hairStyle: 'short_rugged',
    accessory: 'steel_pauldron',
    scar: true,
  },
  sera: {
    bg1: '#1e1630',
    bg2: '#432d63',
    skin: '#ecc5b0',
    hair: '#1f1b2e',
    cloak: '#352452',
    accent: '#b48aff',
    eyeColor: '#8f52e0',
    hairStyle: 'hooded_bob',
    accessory: 'veil_cowl',
  },
  rowan: {
    bg1: '#1e2538',
    bg2: '#39486b',
    skin: '#e0b89d',
    hair: '#e5e9f0',
    cloak: '#485478',
    accent: '#eab85c',
    eyeColor: '#3a5778',
    hairStyle: 'elder_swept',
    accessory: 'elder_beard',
  },
  malakor: {
    bg1: '#21102e',
    bg2: '#521f42',
    skin: '#d9c6c9',
    hair: '#c9cfd9',
    cloak: '#361f47',
    accent: '#ffbf5e',
    eyeColor: '#d97824',
    hairStyle: 'archon_slick',
    accessory: 'void_gem',
  },
  vaelis: {
    bg1: '#142436',
    bg2: '#2d4b6e',
    skin: '#e0c7be',
    hair: '#9fb8cf',
    cloak: '#274263',
    accent: '#8ae8ff',
    eyeColor: '#4cb5e6',
    hairStyle: 'archon_slick',
    accessory: 'frost_fur',
    scar: true,
  },
  sol_iv: {
    bg1: '#2e2112',
    bg2: '#6b4b1e',
    skin: '#cfa144',
    hair: '#eab85c',
    cloak: '#8f6224',
    accent: '#ff6644',
    eyeColor: '#ff4824',
    hairStyle: 'automaton_crown',
    accessory: 'solar_visor',
  },
  chronophage: {
    bg1: '#0d0817',
    bg2: '#2e1647',
    skin: '#241438',
    hair: '#c87eff',
    cloak: '#140c21',
    accent: '#c87eff',
    eyeColor: '#f5d4ff',
    hairStyle: 'cosmic_horns',
    accessory: 'hourglass_rift',
  },
  garret: {
    bg1: '#2e1c14',
    bg2: '#593322',
    skin: '#db9e79',
    hair: '#543527',
    cloak: '#5e4535',
    accent: '#eb8340',
    eyeColor: '#4d3324',
    hairStyle: 'short_rugged',
    accessory: 'smith_apron',
  },
  wren: {
    bg1: '#1a2e22',
    bg2: '#355941',
    skin: '#f0c8ab',
    hair: '#9c4c2e',
    cloak: '#355c40',
    accent: '#98db6e',
    eyeColor: '#3f7848',
    hairStyle: 'ranger_cap',
    accessory: 'feather_scarf',
  },
  orin: {
    bg1: '#2b2419',
    bg2: '#57472e',
    skin: '#e6be9c',
    hair: '#9c9288',
    cloak: '#5e4c36',
    accent: '#eab85c',
    eyeColor: '#4c6d78',
    hairStyle: 'tinker_wild',
    accessory: 'brass_goggles',
  },
  talia: {
    bg1: '#2e221b',
    bg2: '#5e4838',
    skin: '#f2ccb1',
    hair: '#87442a',
    cloak: '#4f6b4b',
    accent: '#ffd98a',
    eyeColor: '#5d7a47',
    hairStyle: 'braid_crown',
    accessory: 'floral_clasp',
  },
  lyriel: {
    bg1: '#1b2238',
    bg2: '#36456e',
    skin: '#edd5cc',
    hair: '#cbd4eb',
    cloak: '#3a4c78',
    accent: '#8ae8ff',
    eyeColor: '#6999d6',
    hairStyle: 'long_braid',
    accessory: 'crescent_circlet',
  },
  darius: {
    bg1: '#261a1d',
    bg2: '#4d2b32',
    skin: '#ddb092',
    hair: '#787d8a',
    cloak: '#6b2c32',
    accent: '#cfd8e8',
    eyeColor: '#3d4c5c',
    hairStyle: 'short_rugged',
    accessory: 'steel_gorget',
    scar: true,
  },
  vera: {
    bg1: '#1c1d30',
    bg2: '#393b61',
    skin: '#edd0bc',
    hair: '#2b2436',
    cloak: '#34385c',
    accent: '#e0b86e',
    eyeColor: '#52497a',
    hairStyle: 'bun',
    accessory: 'spectacles',
  },
  vex: {
    bg1: '#24141d',
    bg2: '#4f2033',
    skin: '#e0b8a8',
    hair: '#4a1c2a',
    cloak: '#2e242c',
    accent: '#eb6b75',
    eyeColor: '#a63344',
    hairStyle: 'spiky',
    accessory: 'half_mask',
  },
  bryn: {
    bg1: '#1d2b22',
    bg2: '#385240',
    skin: '#e8bf9e',
    hair: '#7d563b',
    cloak: '#47614e',
    accent: '#b8db88',
    eyeColor: '#486b4e',
    hairStyle: 'short_parted',
    accessory: 'feather_scarf',
  },
  thorne: {
    bg1: '#24221b',
    bg2: '#4a4434',
    skin: '#d9ad8c',
    hair: '#594a3c',
    cloak: '#4a473e',
    accent: '#d4b26e',
    eyeColor: '#4f4438',
    hairStyle: 'short_rugged',
    accessory: 'steel_pauldron',
  },
  aldous: {
    bg1: '#1e222e',
    bg2: '#3b4359',
    skin: '#e3bca0',
    hair: '#b8bec9',
    cloak: '#454e66',
    accent: '#d9c082',
    eyeColor: '#4e5d75',
    hairStyle: 'elder_swept',
    accessory: 'elder_beard',
  },
  maren: {
    bg1: '#1a262b',
    bg2: '#314952',
    skin: '#ebc5ab',
    hair: '#69402e',
    cloak: '#3c5a63',
    accent: '#8ee0c6',
    eyeColor: '#3a7570',
    hairStyle: 'braid_crown',
    accessory: 'floral_clasp',
  },
};

function renderHairBack(p: PortraitPreset): React.ReactElement | null {
  if (p.hairStyle === 'long_braid' || p.hairStyle === 'braid_crown') {
    return React.createElement(
      'g',
      null,
      React.createElement('ellipse', { cx: 40, cy: 36, rx: 19, ry: 22, fill: p.hair }),
      React.createElement('path', {
        d: 'M 22 42 Q 19 60 25 70 L 31 66 Q 27 54 27 42 Z',
        fill: p.hair,
      }),
      React.createElement('path', {
        d: 'M 58 42 Q 61 60 55 70 L 49 66 Q 53 54 53 42 Z',
        fill: p.hair,
      })
    );
  }
  if (p.hairStyle === 'hooded_bob') {
    return React.createElement(
      'g',
      null,
      React.createElement('path', {
        d: 'M 17 58 Q 16 20 40 12 Q 64 20 63 58 Z',
        fill: p.cloak,
      }),
      React.createElement('ellipse', { cx: 40, cy: 36, rx: 16, ry: 18, fill: p.hair })
    );
  }
  if (p.hairStyle === 'bun') {
    return React.createElement(
      'g',
      null,
      React.createElement('circle', { cx: 40, cy: 14, r: 7.5, fill: p.hair }),
      React.createElement('ellipse', { cx: 40, cy: 34, rx: 17, ry: 19, fill: p.hair })
    );
  }
  if (p.hairStyle === 'cosmic_horns') {
    return React.createElement(
      'g',
      null,
      React.createElement('path', {
        d: 'M 26 26 Q 14 14 22 6 Q 26 16 32 22 Z',
        fill: p.accent,
      }),
      React.createElement('path', {
        d: 'M 54 26 Q 66 14 58 6 Q 54 16 48 22 Z',
        fill: p.accent,
      })
    );
  }
  if (p.hairStyle === 'automaton_crown') {
    return React.createElement('polygon', {
      points: '22,34 26,14 34,20 40,10 46,20 54,14 58,34',
      fill: p.hair,
      stroke: p.accent,
      strokeWidth: 1,
    });
  }
  return React.createElement('ellipse', { cx: 40, cy: 33, rx: 18, ry: 20, fill: p.hair });
}

function renderHairFront(p: PortraitPreset): React.ReactElement | null {
  switch (p.hairStyle) {
    case 'spiky':
      return React.createElement('path', {
        d: 'M 23 33 L 26 20 L 33 25 L 40 15 L 47 25 L 54 20 L 57 33 Q 48 26 40 28 Q 32 26 23 33 Z',
        fill: p.hair,
      });
    case 'tinker_wild':
      return React.createElement('path', {
        d: 'M 21 35 L 22 18 L 30 23 L 36 14 L 44 22 L 52 14 L 59 24 L 58 35 Q 48 27 40 29 Q 31 27 21 35 Z',
        fill: p.hair,
      });
    case 'ranger_cap':
      return React.createElement(
        'g',
        null,
        React.createElement('path', {
          d: 'M 22 31 Q 28 13 44 15 Q 58 17 58 31 Q 40 24 22 31 Z',
          fill: p.cloak,
        }),
        React.createElement('path', {
          d: 'M 48 19 L 64 11 L 54 23 Z',
          fill: p.accent,
        })
      );
    case 'automaton_crown':
      return React.createElement('path', {
        d: 'M 26 30 L 54 30 L 52 24 L 28 24 Z',
        fill: '#785119',
      });
    case 'cosmic_horns':
      return null;
    case 'archon_slick':
      return React.createElement('path', {
        d: 'M 24 32 Q 30 16 40 20 Q 50 16 56 32 Q 49 23 40 25 Q 31 23 24 32 Z',
        fill: p.hair,
      });
    default:
      return React.createElement('path', {
        d: 'M 24 32 Q 32 18 40 22 Q 48 18 56 32 Q 48 25 40 27 Q 32 25 24 32 Z',
        fill: p.hair,
      });
  }
}

function renderAccessory(p: PortraitPreset): React.ReactElement | null {
  switch (p.accessory) {
    case 'solar_scarf':
      return React.createElement(
        'g',
        null,
        React.createElement('path', {
          d: 'M 22 57 Q 40 66 58 57 L 55 66 Q 40 73 25 66 Z',
          fill: p.accent,
        }),
        React.createElement('circle', { cx: 40, cy: 63, r: 3.2, fill: '#fff3c4', stroke: '#7a5418', strokeWidth: 1 })
      );
    case 'ember_brooch':
      return React.createElement(
        'g',
        null,
        React.createElement('path', {
          d: 'M 22 56 L 34 72 L 46 72 L 58 56',
          fill: 'none',
          stroke: '#ffd98a',
          strokeWidth: 2,
        }),
        React.createElement('polygon', {
          points: '40,60 44,66 40,72 36,66',
          fill: p.accent,
          stroke: '#ffe59c',
          strokeWidth: 1,
        })
      );
    case 'steel_pauldron':
      return React.createElement(
        'g',
        null,
        React.createElement('path', {
          d: 'M 10 78 Q 14 54 29 58 L 28 78 Z',
          fill: '#7d92ab',
          stroke: p.accent,
          strokeWidth: 1.5,
        }),
        React.createElement('path', {
          d: 'M 70 78 Q 66 54 51 58 L 52 78 Z',
          fill: '#7d92ab',
          stroke: p.accent,
          strokeWidth: 1.5,
        })
      );
    case 'veil_cowl':
      return React.createElement('path', {
        d: 'M 24 52 Q 40 58 56 52 L 58 64 Q 40 70 22 64 Z',
        fill: '#291a40',
        stroke: p.accent,
        strokeWidth: 1.2,
      });
    case 'elder_beard':
      return React.createElement('path', {
        d: 'M 28 48 Q 40 68 52 48 Q 46 55 40 55 Q 34 55 28 48 Z',
        fill: p.hair,
      });
    case 'void_gem':
      return React.createElement(
        'g',
        null,
        React.createElement('polygon', { points: '40,14 44,21 40,26 36,21', fill: p.accent }),
        React.createElement('path', {
          d: 'M 16 62 L 26 50 L 34 62',
          fill: p.cloak,
          stroke: p.accent,
          strokeWidth: 1.2,
        }),
        React.createElement('path', {
          d: 'M 64 62 L 54 50 L 46 62',
          fill: p.cloak,
          stroke: p.accent,
          strokeWidth: 1.2,
        })
      );
    case 'frost_fur':
      return React.createElement('path', {
        d: 'M 20 60 Q 30 52 40 58 Q 50 52 60 60 Q 54 68 40 68 Q 26 68 20 60 Z',
        fill: '#d9eefc',
      });
    case 'solar_visor':
      return React.createElement(
        'g',
        null,
        React.createElement('rect', { x: 28, y: 35, width: 24, height: 6, rx: 2, fill: '#2b1b12' }),
        React.createElement('rect', { x: 30, y: 36.8, width: 20, height: 2.5, rx: 1, fill: p.eyeColor }),
        React.createElement('line', { x1: 40, y1: 44, x2: 40, y2: 53, stroke: '#7a5116', strokeWidth: 1.5 })
      );
    case 'hourglass_rift':
      return React.createElement(
        'g',
        null,
        React.createElement('polygon', {
          points: '34,28 46,28 41,38 46,48 34,48 39,38',
          fill: p.accent,
          fillOpacity: 0.75,
        }),
        React.createElement('circle', {
          cx: 40,
          cy: 38,
          r: 20,
          fill: 'none',
          stroke: '#ffd98a',
          strokeWidth: 1.2,
          strokeDasharray: '3 3',
        })
      );
    case 'smith_apron':
      return React.createElement(
        'g',
        null,
        React.createElement('path', { d: 'M 28 57 L 33 78 L 47 78 L 52 57 Z', fill: '#3d281a' }),
        React.createElement('path', { d: 'M 32 48 Q 40 53 48 48', fill: 'none', stroke: p.hair, strokeWidth: 3.2, strokeLinecap: 'round' })
      );
    case 'brass_goggles':
      return React.createElement(
        'g',
        null,
        React.createElement('circle', { cx: 33, cy: 25, r: 5, fill: '#62c5f2', stroke: '#eab85c', strokeWidth: 1.8 }),
        React.createElement('circle', { cx: 47, cy: 25, r: 5, fill: '#62c5f2', stroke: '#eab85c', strokeWidth: 1.8 }),
        React.createElement('line', { x1: 38, y1: 25, x2: 42, y2: 25, stroke: '#eab85c', strokeWidth: 2 })
      );
    case 'crescent_circlet':
      return React.createElement('path', {
        d: 'M 28 24 Q 40 29 52 24',
        fill: 'none',
        stroke: p.accent,
        strokeWidth: 2,
      });
    case 'floral_clasp':
      return React.createElement('circle', { cx: 52, cy: 28, r: 3.5, fill: p.accent });
    case 'steel_gorget':
      return React.createElement('path', {
        d: 'M 24 58 Q 40 68 56 58 L 54 66 Q 40 74 26 66 Z',
        fill: '#8592a6',
        stroke: '#d9e3f0',
        strokeWidth: 1,
      });
    case 'spectacles':
      return React.createElement(
        'g',
        null,
        React.createElement('circle', { cx: 34, cy: 38, r: 4.2, fill: 'none', stroke: p.accent, strokeWidth: 1.2 }),
        React.createElement('circle', { cx: 46, cy: 38, r: 4.2, fill: 'none', stroke: p.accent, strokeWidth: 1.2 }),
        React.createElement('line', { x1: 38.2, y1: 38, x2: 41.8, y2: 38, stroke: p.accent, strokeWidth: 1.2 })
      );
    case 'half_mask':
      return React.createElement('path', {
        d: 'M 27 42 Q 40 46 53 42 L 50 54 Q 40 58 30 54 Z',
        fill: '#211821',
        stroke: p.accent,
        strokeWidth: 1,
      });
    case 'feather_scarf':
      return React.createElement('path', {
        d: 'M 24 58 Q 40 65 56 58 L 52 64 Q 40 70 28 64 Z',
        fill: p.accent,
      });
  }
}

export function renderPortraitSvg(
  portraitId = 'kaelen',
  mood: 'neutral' | 'happy' | 'angry' | 'sad' | 'determined' = 'neutral',
  size = 76
): React.ReactElement {
  const p = PRESETS[portraitId] ?? {
    bg1: '#1f2838',
    bg2: '#3b4a66',
    skin: '#ebc2a4',
    hair: '#694935',
    cloak: '#4a5c78',
    accent: '#eab85c',
    eyeColor: '#25324a',
    hairStyle: 'short_parted' as const,
    accessory: 'feather_scarf' as const,
  };

  const browOffset = mood === 'angry' || mood === 'determined' ? 2 : mood === 'sad' ? -1.5 : 0;
  const mouthPath =
    mood === 'happy'
      ? 'M 33 50 Q 40 56 47 50'
      : mood === 'sad'
        ? 'M 34 54 Q 40 49.5 46 54'
        : mood === 'angry'
          ? 'M 34 52 L 46 51'
          : 'M 35 51.5 Q 40 53.5 45 51.5';

  const isConstruct = p.accessory === 'solar_visor' || p.accessory === 'hourglass_rift';

  return React.createElement(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 80 80',
      style: { borderRadius: 10, border: `1px solid ${p.accent}88`, flexShrink: 0 },
    },
    React.createElement(
      'defs',
      null,
      React.createElement(
        'linearGradient',
        { id: `bg_${portraitId}`, x1: '0', y1: '0', x2: '1', y2: '1' },
        React.createElement('stop', { offset: '0%', stopColor: p.bg1 }),
        React.createElement('stop', { offset: '100%', stopColor: p.bg2 })
      )
    ),
    React.createElement('rect', { width: 80, height: 80, rx: 10, fill: `url(#bg_${portraitId})` }),
    // Halo / sundial ring behind character
    React.createElement('circle', {
      cx: 40,
      cy: 36,
      r: 27,
      fill: 'none',
      stroke: p.accent,
      strokeWidth: 1.2,
      strokeOpacity: 0.42,
      strokeDasharray: '4 3',
    }),
    // Shoulders / Cloak
    React.createElement('path', {
      d: 'M 10 80 Q 16 55 40 55 Q 64 55 70 80 Z',
      fill: p.cloak,
    }),
    React.createElement('path', {
      d: 'M 25 57 L 40 68 L 55 57',
      fill: 'none',
      stroke: p.accent,
      strokeWidth: 2,
    }),
    // Neck
    React.createElement('rect', { x: 35, y: 49, width: 10, height: 9, rx: 3, fill: p.skin }),
    // Hair Back
    renderHairBack(p),
    // Face
    React.createElement('ellipse', { cx: 40, cy: 38, rx: 14, ry: 17, fill: p.skin }),
    // Subtle cheek / chin shadow
    React.createElement('path', {
      d: 'M 27 42 Q 40 57 53 42 Q 40 53 27 42 Z',
      fill: '#000000',
      fillOpacity: 0.08,
    }),
    // Scar if applicable
    p.scar
      ? React.createElement('line', {
          x1: 45,
          y1: 31,
          x2: 49,
          y2: 44,
          stroke: '#99554d',
          strokeWidth: 1.5,
          strokeLinecap: 'round',
        })
      : null,
    // Eyes (unless replaced by visor/rift)
    !isConstruct
      ? React.createElement(
          'g',
          null,
          React.createElement('ellipse', { cx: 34, cy: 38, rx: 2.8, ry: 2.3, fill: '#f7f8fc' }),
          React.createElement('ellipse', { cx: 46, cy: 38, rx: 2.8, ry: 2.3, fill: '#f7f8fc' }),
          React.createElement('circle', { cx: 34, cy: 38, r: 1.9, fill: p.eyeColor }),
          React.createElement('circle', { cx: 46, cy: 38, r: 1.9, fill: p.eyeColor }),
          React.createElement('circle', { cx: 34.7, cy: 37.3, r: 0.75, fill: '#ffffff' }),
          React.createElement('circle', { cx: 46.7, cy: 37.3, r: 0.75, fill: '#ffffff' }),
          // Brows
          React.createElement('line', {
            x1: 30,
            y1: 33 + browOffset,
            x2: 37,
            y2: 34 - browOffset * 0.5,
            stroke: p.hair,
            strokeWidth: 2,
            strokeLinecap: 'round',
          }),
          React.createElement('line', {
            x1: 43,
            y1: 34 - browOffset * 0.5,
            x2: 50,
            y2: 33 + browOffset,
            stroke: p.hair,
            strokeWidth: 2,
            strokeLinecap: 'round',
          }),
          // Mouth
          React.createElement('path', {
            d: mouthPath,
            fill: 'none',
            stroke: '#6e3f35',
            strokeWidth: 1.8,
            strokeLinecap: 'round',
          })
        )
      : null,
    // Hair Bangs / Crown
    renderHairFront(p),
    // Signature Collar / Crest / Visor / Accessories
    renderAccessory(p)
  );
}
