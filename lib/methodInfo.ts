import type { MethodType } from './types'

export interface MethodInfo {
  label: string
  color: string
  tagline: string
  description: string
  keyPrinciples: string[]
  suitedFor: string
  link: string
}

export const METHOD_INFO: Record<Exclude<MethodType, 'none'>, MethodInfo> = {
  freinet: {
    label: 'Freinet',
    color: '#ef4444',
    tagline: 'Leren vanuit het kind, met en voor de samenleving',
    description:
      'Freinetonderwijs vertrekt vanuit de interesses en ervaringen van het kind. Kinderen leren via vrije expressie, coöperatief werk en echte taken zoals drukken, koken of tuinieren. Er is geen klassiek lesboek — kinderen onderzoeken, maken en presenteren zelf.',
    keyPrinciples: [
      'Vrije expressie (teksten, tekeningen, theater)',
      'Coöperatief leren in groep',
      'Echte levenstaken als leermiddel',
      'Klasvergadering als democratisch orgaan',
    ],
    suitedFor: 'Kinderen die nood hebben aan bewegingsvrijheid, creatieve ruimte en een sterke groepsdynamiek.',
    link: 'https://data-onderwijs.vlaanderen.be/onderwijsaanbod/bao/methodes',
  },
  montessori: {
    label: 'Montessori',
    color: '#f97316',
    tagline: 'Help mij het zelf te doen',
    description:
      'Montessorionderwijs plaatst het kind centraal in zijn eigen ontwikkeling. Kinderen werken zelfstandig met speciaal didactisch materiaal, in hun eigen tempo en volgorde. De leerkracht is begeleider, geen instructor. Klassen zijn leeftijdsgemengd.',
    keyPrinciples: [
      'Zelfgestuurd leren in eigen tempo',
      'Concreet, zintuiglijk leermateriaal',
      'Leeftijdsgemengde klassen (3 jaar span)',
      'Lange ononderbroken werkperiodes',
    ],
    suitedFor: 'Kinderen die graag zelfstandig werken, gebaat zijn bij structuur via materiaal en een rustige omgeving.',
    link: 'https://data-onderwijs.vlaanderen.be/onderwijsaanbod/bao/methodes',
  },
  steiner: {
    label: 'Steiner / Waldorf',
    color: '#eab308',
    tagline: 'Hoofd, hart en handen in evenwicht',
    description:
      'Steinerpedagogie (ook Waldorf) werkt met het ritme van het kind en de seizoenen. Kunstzinnige vakken (muziek, euritmie, schilderen) zijn even belangrijk als cognitieve vakken. Kinderen leren via beelden en verhalen, niet via abstracte instructie. Er zijn geen cijferraporten in de lagere school.',
    keyPrinciples: [
      'Integratie van kunst in alle vakken',
      'Seizoensgericht jaarritme',
      'Geen cijferrapport — beschrijvende evaluatie',
      'Euritmie als bewegingsvorm',
    ],
    suitedFor: 'Kinderen die floreren via kunst, beweging en een holistische benadering van leren.',
    link: 'https://data-onderwijs.vlaanderen.be/onderwijsaanbod/bao/methodes',
  },
  jenaplan: {
    label: 'Jenaplan',
    color: '#06b6d4',
    tagline: 'Samen leven, samen leren',
    description:
      'Jenaplanscholen werken met stamgroepen van drie leeftijdsjaren. De basisactiviteiten zijn gesprek, spel, werk en viering. Kinderen leren van en met elkaar in een familiale sfeer. Het weekplan geeft structuur maar laat autonomie toe.',
    keyPrinciples: [
      'Stamgroepen (leeftijdsgemengd, 3 jaar)',
      'Kringesprek als dagelijkse start',
      'Weekplan met keuzeruimte',
      'Viering als gemeenschapsmoment',
    ],
    suitedFor: 'Kinderen die baat hebben bij een hecht groepsgevoel, peer-learning en een familiale schoolcultuur.',
    link: 'https://data-onderwijs.vlaanderen.be/onderwijsaanbod/bao/methodes',
  },
  dalton: {
    label: 'Dalton',
    color: '#ec4899',
    tagline: 'Vrijheid, verantwoordelijkheid en samenwerking',
    description:
      'Daltononderwijs geeft kinderen keuzevrijheid in hoe en wanneer ze taken maken, maar houdt hen verantwoordelijk voor de resultaten. Via een takenbord of takenboekje plannen kinderen hun eigen werk. Samenwerken en zelfevaluatie staan centraal.',
    keyPrinciples: [
      'Taakgericht werken met takenbord',
      'Eigen planning en tijdsbeheer',
      'Samenwerken op eigen initiatief',
      'Zelfreflectie en zelfevaluatie',
    ],
    suitedFor: 'Kinderen die baat hebben bij structuur én autonomie, en leren plannen en verantwoordelijkheid nemen.',
    link: 'https://data-onderwijs.vlaanderen.be/onderwijsaanbod/bao/methodes',
  },
  ervaringsgericht: {
    label: 'Ervaringsgericht',
    color: '#84cc16',
    tagline: 'Welbevinden en betrokkenheid als basis',
    description:
      'Ervaringsgerichte scholen (EGO) werken vanuit het model van Ferre Laevers. Welbevinden en betrokkenheid van het kind zijn de twee kernparameters. Leerkrachten observeren voortdurend of kinderen zich goed voelen en écht bezig zijn — en passen hun aanpak aan.',
    keyPrinciples: [
      'Meten van welbevinden en betrokkenheid',
      'Rijke speelhoeken en leeromgevingen',
      'Initiatiefruimte voor kinderen',
      'Leerkracht als sensitieve begeleider',
    ],
    suitedFor: 'Kinderen die nood hebben aan een warme, veilige omgeving waar hun welbevinden voorop staat.',
    link: 'https://data-onderwijs.vlaanderen.be/onderwijsaanbod/bao/methodes',
  },
}
