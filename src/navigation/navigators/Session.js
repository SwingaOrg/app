import React from 'react'

import Profile from '../../scenes/Company/Profile'
import DeleteAccount from '../../scenes/Help/DeleteAccount'
import CompanyItem from '../../scenes/Items/CompanyItem'
import CompanyRequest from '../../scenes/Items/CompanyRequest'
import CustomRequest from '../../scenes/Items/CustomRequest'
import ItemRequest from '../../scenes/Items/ItemRequest'
import NearbyItemFilter from '../../scenes/Items/NearbyItemFilter'
import NearbyItemSearch from '../../scenes/Items/NearbyItemSearch'
import Conversation from '../../scenes/Messages/Conversation'
import Facebook from '../../scenes/Misc/Facebook'
import Report from '../../scenes/Misc/Report'
import AddItem from '../../scenes/Profile/AddItem'
import CreateGroup from '../../scenes/Profile/CreateGroup'
import EditProfile from '../../scenes/Profile/EditProfile'
import Groups from '../../scenes/Profile/Groups'
import Items from '../../scenes/Profile/Items'
import ItemSearch from '../../scenes/Profile/ItemSearch'
import Loans from '../../scenes/Profile/Loans'
import ProfileImage from '../../scenes/Profile/ProfileImage'
import {
  TABS,
  FACEBOOK_CONNECT,
  SEARCH_NEARBY_ITEMS,
  CONVERSATION,
  PROFILE_IMAGE,
  EDIT_PROFILE,
  LOANS,
  ITEMS,
  GROUPS,
  CUSTOM_ITEM_REQUEST,
  SEARCH_ITEMS,
  CREATE_ITEM,
  COMPANY_ITEM,
  COMPANY_ITEM_REQUEST,
  ITEM_REQUEST,
  REPORT,
  CREATE_GROUP,
  FILTER_NEARBY_ITEMS,
  DELETE_ACCOUNT,
  COMPANY_PAGE,
} from '../routes'

import TabsNavigator from './Tabs'

const Session = Stack => (
  <>
    <Stack.Screen
      name={TABS}
      component={TabsNavigator}
      options={{
        headerShown: false,
      }}
    />
    <Stack.Screen
      name={FACEBOOK_CONNECT}
      component={Facebook}
      options={{
        headerShown: false,
      }}
    />
    <Stack.Screen
      name={SEARCH_NEARBY_ITEMS}
      component={NearbyItemSearch}
      options={{
        headerTransparent: true,
      }}
    />
    <Stack.Screen
      name={FILTER_NEARBY_ITEMS}
      component={NearbyItemFilter}
      options={{
        headerTransparent: true,
      }}
    />
    <Stack.Screen
      name={CUSTOM_ITEM_REQUEST}
      component={CustomRequest}
      options={{
        headerTransparent: true,
      }}
    />
    <Stack.Screen
      name={ITEM_REQUEST}
      component={ItemRequest}
      options={{
        headerTransparent: true,
        presentation: 'fullScreenModal',
      }}
    />
    <Stack.Screen
      name={CONVERSATION}
      component={Conversation}
      options={{
        headerTransparent: true,
      }}
    />
    <Stack.Screen
      name={PROFILE_IMAGE}
      component={ProfileImage}
      options={{
        headerTransparent: true,
      }}
    />
    <Stack.Screen
      name={EDIT_PROFILE}
      component={EditProfile}
      options={{
        gestureEnabled: false,
        headerTransparent: true,
      }}
    />
    <Stack.Screen
      name={LOANS}
      component={Loans}
      options={{
        headerTransparent: true,
      }}
    />
    <Stack.Screen
      name={ITEMS}
      component={Items}
      options={{
        headerTransparent: true,
      }}
    />
    <Stack.Screen
      name={GROUPS}
      component={Groups}
      options={{
        headerTransparent: true,
      }}
    />
    <Stack.Screen
      name={CREATE_GROUP}
      component={CreateGroup}
      options={{
        headerTransparent: true,
      }}
    />
    <Stack.Screen
      name={SEARCH_ITEMS}
      component={ItemSearch}
      options={{
        headerTransparent: true,
      }}
    />
    <Stack.Screen
      name={CREATE_ITEM}
      component={AddItem}
      options={{
        gestureEnabled: false,
        headerTransparent: true,
      }}
    />
    <Stack.Screen
      name={COMPANY_ITEM}
      component={CompanyItem}
      options={{
        headerTransparent: true,
      }}
    />
    <Stack.Screen
      name={COMPANY_ITEM_REQUEST}
      component={CompanyRequest}
      options={{
        headerTransparent: true,
      }}
    />
    <Stack.Screen
      name={REPORT}
      component={Report}
      options={{
        headerTransparent: true,
      }}
    />
    <Stack.Screen
      name={DELETE_ACCOUNT}
      component={DeleteAccount}
      options={{
        headerTransparent: true,
      }}
    />
    <Stack.Screen name={COMPANY_PAGE} component={Profile} options={{}} />
  </>
)

export default Session
