import React, { useEffect } from 'react';
import { View, Text, PermissionsAndroid, Alert, Platform } from 'react-native';
import SmsAndroid from 'react-native-get-sms-android';
import { parseMomoMessage, MomoMessage } from './src/utils';
import { saveAsXML } from './src/xmlProcessor';
import TransactionsList from './src/TransactionsList';

export default function App() {
  useEffect(() => {
    requestSMSPermission();
  }, []);

  // Request runtime permission to read SMS
  const requestSMSPermission = async () => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_SMS,
          {
            title: 'SMS Permission',
            message: 'This app needs access to your SMS to read M-Money messages.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );

        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          readMMoneyMessages();
        } else {
          Alert.alert('Permission denied', 'Cannot read SMS messages.');
        }
      } else {
        Alert.alert('Unsupported', 'SMS reading is only supported on Android.');
      }
    } catch (err) {
      console.warn(err);
    }
  };

  // Read SMS messages specifically from "M-Money"
  const readMMoneyMessages = () => {
    SmsAndroid.list(
      JSON.stringify({
        box: 'inbox',
        minDate: 0,
        maxDate: Date.now(),
        // optional: filter by body content too if desired
        bodyRegex: '.*',
      }),
      fail => console.log('Failed to fetch SMS:', fail),
      (count, smsList) => {
        const messages = JSON.parse(smsList);

        // Filter only messages where sender is exactly "M-Money"
        const mMoneyMessages: MomoMessage[] = messages
          .filter((m: { address: string; body: string }) => m.address === 'M-Money')
          .map((m: { address: string; body: string }) => parseMomoMessage(m.body));

        // Save all filtered M-Money messages as XML
        saveAsXML(mMoneyMessages);

        Alert.alert('Done', `${mMoneyMessages.length} M-Money messages saved as XML.`);
      }
    );
  };

  return (
    <View style={{ padding: 20, flex: 1 }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold' }}>M-Money SMS Reader</Text>
      <Text>Reading all messages from M-Money and saving to XML...</Text>

      {/* Display dummy transactions for testing */}
      <Text style={{ marginTop: 20, fontSize: 18, fontWeight: 'bold' }}>Demo Transactions:</Text>
      <TransactionsList />
    </View>
  );
}
