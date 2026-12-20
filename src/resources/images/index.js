import Constants from 'expo-constants'

const path = './'

const logoLaunch = require(`${path}logo_launch.png`)
const logoLaunchSmall = require(`${path}logo_launch_small.png`)
const logoLaunchStage = require(`${path}logo_launch_red.png`)
const logoLaunchStageSmall = require(`${path}logo_launch_red_small.png`)

export const Images = {
  handshakeIcon: require(`${path}handshake_icon.png`),
  facebookLogoBlack: require(`${path}facebook_logo_black.png`),
  facebookLogoWhite: require(`${path}facebook_logo_white.png`),
  logoSmall: require(`${path}logo_small.png`),
  logoSmallShaded: require(`${path}logo_small_shaded.png`),
  logoIcon: require(`${path}logo_icon.png`),
  logoLaunch:
    Constants.expoConfig.extra.appFlavor === 'stage'
      ? logoLaunchStage
      : logoLaunch,
  logoLaunchSmall:
    Constants.expoConfig.extra.appFlavor === 'stage'
      ? logoLaunchStageSmall
      : logoLaunchSmall,

  screen: {
    home: {
      itemBackground: require(`${path}screens/home/item_background.png`),
    },
    launch: {
      background: require(`${path}screens/launch/launch_background.jpg`),
    },
    register: {
      slideshowA: require(`${path}screens/register/slideshow_a.jpg`),
      slideshowB: require(`${path}screens/register/slideshow_b.jpg`),
      slideshowC: require(`${path}screens/register/slideshow_c.jpg`),
      background: require(`${path}screens/register/background.png`),
    },
    welcome: {
      background: require(`${path}screens/welcome/background.jpg`),
    },
    companyProfile: {
      curve: require('../../resources/images/screens/company/Kurva.png'),
      bannerBackground: require('../../resources/images/screens/company/Faded_background.jpg'),
    },
  },

  text: {
    bestExperience: require(`${path}text/best_experience.png`),
    swingaMakesSure: require(`${path}text/swinga_makes_sure.png`),
  },
}
