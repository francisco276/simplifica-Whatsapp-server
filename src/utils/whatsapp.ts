/* eslint-disable @typescript-eslint/restrict-template-expressions */
import parsePhoneNumber, { CountryCode, parsePhoneNumberFromString } from 'libphonenumber-js'

const REGEX_GROUP = /^.+@g\.us$/
const WA_SUFFIX_JID = '@s.whatsapp.net'

export const isWhatsAppGroup = (jid: string): boolean => {
  return REGEX_GROUP.test(jid)
}

export const formatPhoneToWhatsAppJID = (phoneNumber: string, countryShortName: CountryCode): string => {
  if (phoneNumber === null || phoneNumber === undefined) throw new Error('Phone number is required')

  try {
    const parsedNumber = parsePhoneNumber(phoneNumber, countryShortName)

    if (parsedNumber === undefined || (parsedNumber.isValid())) {
      throw new Error('Invalid phone number')
    }

    const countryCode = parsedNumber.countryCallingCode
    const country = parsedNumber.country
    let nationalNumber = parsedNumber.nationalNumber.replace(/^0+/, '')

    let formattedNumber: string

    // Apply WhatsApp-specific rules
    switch (country) {
      case 'AR': // Argentina: +54 9 XXX XXX XXXX
        if (nationalNumber.startsWith('15')) {
          nationalNumber = nationalNumber.substring(2)
        }
        formattedNumber = `${countryCode}9${nationalNumber}`
        break

      case 'MX': // Mexico: +52 1 XXX XXX XXXX
        formattedNumber = `${countryCode}1${nationalNumber}`
        break

      default: // All other countries
        formattedNumber = `${countryCode}${nationalNumber}`
        break
    }

    return `${formattedNumber}${WA_SUFFIX_JID}`
  } catch (error) {
    throw new Error('Failed to parse phone number')
  }
}

export const jidToFormatedPhone = (jid: string = ''): string | null => {
  if (!jid.endsWith('@s.whatsapp.net')) return null

  let raw = jid.replace(/:.*|@s\.whatsapp\.net/g, '')

  // México 🇲🇽: remove the 1 after +52
  if (raw.startsWith('521') && raw.length === 13) {
    raw = '52' + raw.slice(3) // remove the '1'
  }

  // Argentina 🇦🇷: remove the 9 after +54
  if (raw.startsWith('549') && raw.length >= 12) {
    raw = '54' + raw.slice(3) // remove the '9'
  }

  const phone = parsePhoneNumberFromString('+' + raw)

  if (phone?.isValid() === true) {
    return phone.number // e.g., +525512345678
  }

  return null
}
