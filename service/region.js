const regionRoutes = [
  {
    platforms: new Set(['NA', 'NA1', 'BR', 'BR1', 'LAN', 'LAN1', 'LAS', 'LAS1', 'OCE', 'OC1', 'PBE', 'PBE1']),
    accountRoutingHost: 'americas.api.riotgames.com',
    matchRoutingHost: 'americas.api.riotgames.com',
  },
  {
    platforms: new Set(['EUW', 'EUW1', 'EUNE', 'EUN1', 'TR', 'TR1', 'RU', 'ME', 'ME1']),
    accountRoutingHost: 'europe.api.riotgames.com',
    matchRoutingHost: 'europe.api.riotgames.com',
  },
  {
    platforms: new Set(['KR', 'JP', 'JP1']),
    accountRoutingHost: 'asia.api.riotgames.com',
    matchRoutingHost: 'asia.api.riotgames.com',
  },
  {
    platforms: new Set(['PH', 'PH2', 'SG', 'SG2', 'TH', 'TH2', 'TW', 'TW2', 'VN', 'VN2']),
    accountRoutingHost: 'sea.api.riotgames.com',
    matchRoutingHost: 'sea.api.riotgames.com',
  },
];

const platformHosts = {
  NA1: 'na1.api.riotgames.com',
  BR1: 'br1.api.riotgames.com',
  LAN1: 'la1.api.riotgames.com',
  LAS1: 'la2.api.riotgames.com',
  OC1: 'oc1.api.riotgames.com',
  PBE1: 'pbe1.api.riotgames.com',
  EUW1: 'euw1.api.riotgames.com',
  EUN1: 'eun1.api.riotgames.com',
  TR1: 'tr1.api.riotgames.com',
  RU: 'ru.api.riotgames.com',
  ME1: 'me1.api.riotgames.com',
  KR: 'kr.api.riotgames.com',
  JP1: 'jp1.api.riotgames.com',
  PH2: 'ph2.api.riotgames.com',
  SG2: 'sg2.api.riotgames.com',
  TH2: 'th2.api.riotgames.com',
  TW2: 'tw2.api.riotgames.com',
  VN2: 'vn2.api.riotgames.com',
};

export function riotRegionForTag(tagLine) {
  const normalizedTag = tagLine.trim().toUpperCase();
  const platformAliases = {
    NA: 'NA1',
    BR: 'BR1',
    LAN: 'LAN1',
    LAS: 'LAS1',
    OCE: 'OC1',
    PBE: 'PBE1',
    EUW: 'EUW1',
    EUNE: 'EUN1',
    TR: 'TR1',
    EUN: 'EUN1',
    JP: 'JP1',
    PH: 'PH2',
    SG: 'SG2',
    TH: 'TH2',
    TW: 'TW2',
    VN: 'VN2',
  };
  const platform = platformAliases[normalizedTag] ?? normalizedTag;
  const route = regionRoutes.find((region) => region.platforms.has(normalizedTag) || region.platforms.has(platform));
  if (!route || !platformHosts[platform]) {
    return null;
  }
  return {
    platform,
    accountRoutingHost: route.accountRoutingHost,
    platformRoutingHost: platformHosts[platform],
    matchRoutingHost: route.matchRoutingHost,
  };
}
