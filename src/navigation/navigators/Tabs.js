import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import React, { useEffect, useRef, useState } from 'react'
import { connect } from 'react-redux'

import { Icon } from '../../components'
import { showGreetingModal } from '../../modals'
import { setFlags } from '../../redux'
import { Scripts, openNotification } from '../../scripts'
import { t } from '../../services/language'
import {
  enableNotifications,
  takeLaunchNotification,
} from '../../services/notifications'
import { Theme, modify } from '../../style'
import {
  HOME_STACK,
  PROFILE_STACK,
  MESSAGES_STACK,
  HELP_STACK,
  ITEMS_STACK,
} from '../routes'

import HelpStack from './Help'
import HomeStack from './Home'
import ItemsStack from './Items'
import MessagesStack from './Messages'
import ProfileStack from './Profile'

const iconChat = require('../../resources/images/icon-chat.png')

const Tab = createBottomTabNavigator()

const TabIcon = props => <Icon size={modify(24)} {...props} />

const TabsNavigator = ({
  permissionRequested,
  hasSeenGreeting,
  unreadMessages,
  initialTabRoute,
}) => {
  const [seenGreeting] = useState(!!hasSeenGreeting)
  const [requested] = useState(!!permissionRequested)
  const timer = useRef()

  useEffect(() => {
    if (!seenGreeting) {
      setTimeout(showGreetingModal, 3000)
    } else {
      setTimeout(async () => {
        await enableNotifications()
        if (!requested) {
          setFlags({ requestedNotificationsPermission: true })
        }
      }, 3000)
    }
  }, [seenGreeting, requested])

  useEffect(() => {
    timer.current = setTimeout(() => {
      const notification = takeLaunchNotification()
      if (notification?.type) {
        Scripts.add(openNotification(notification))
      }
    }, 1000)

    return () => {
      clearTimeout(timer.current)
    }
  }, [])

  return (
    <Tab.Navigator
      initialRouteName={initialTabRoute}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Theme.primary,
        tabBarInactiveTintColor: '#888',
        tabBarStyle: [
          {
            display: 'flex',
          },
        ],
        tabBarLabelStyle: {
          paddingTop: 0,
          marginTop: -4,
          marginBottom: 6,
        },
        headerTitle: '',
      }}
    >
      <Tab.Screen
        name={HOME_STACK}
        component={HomeStack}
        options={{
          tabBarLabel: t('navigation.home'),
          tabBarIcon: ({ color }) => TabIcon({ name: 'home', color }),
        }}
      />
      <Tab.Screen
        name={PROFILE_STACK}
        component={ProfileStack}
        options={{
          tabBarLabel: t('navigation.profile'),
          tabBarIcon: ({ color }) => TabIcon({ name: 'people', color }),
        }}
      />
      <Tab.Screen
        name={MESSAGES_STACK}
        component={MessagesStack}
        options={{
          tabBarLabel: t('navigation.messages'),
          tabBarIcon: ({ color }) =>
            TabIcon({ source: iconChat, color, size: 20 }),
          tabBarBadge: unreadMessages > 0 ? unreadMessages : undefined,
        }}
      />
      <Tab.Screen
        name={ITEMS_STACK}
        component={ItemsStack}
        options={{
          tabBarLabel: t('navigation.items'),
          tabBarIcon: ({ color }) => TabIcon({ name: 'assignment', color }),
        }}
      />
      <Tab.Screen
        name={HELP_STACK}
        component={HelpStack}
        options={{
          tabBarLabel: t('navigation.help'),
          tabBarIcon: ({ color }) => TabIcon({ name: 'help', color }),
        }}
      />
    </Tab.Navigator>
  )
}

const mapStateToProps = state => {
  const initialTabRoute = [HOME_STACK, MESSAGES_STACK].includes(
    state.session.initialTabRoute,
  )
    ? state.session.initialTabRoute
    : HOME_STACK

  return {
    permissionRequested: state.settings.flags.requestedNotificationsPermission,
    hasSeenGreeting: state.settings.flags.hasSeenGreeting,
    unreadMessages: state.messages.meta.unread,
    initialTabRoute,
  }
}

export default connect(mapStateToProps)(TabsNavigator)
