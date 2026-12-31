/* Every word on screen and in messages. hi = Hinglish, en = English. */
(function (root) {
  var R = root.REG = root.REG || {};
  R.MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  R.DAYS = { hi: ['Ravivaar', 'Somvaar', 'Mangalvaar', 'Budhvaar', 'Guruvaar', 'Shukravaar', 'Shanivaar'], en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] };
  R.TYPES = {
    gym: { hi: 'Gym', en: 'Gym', wants: ['Membership', 'Personal training', 'Yoga', 'Zumba'] },
    salon: { hi: 'Salon', en: 'Salon', wants: ['Haircut', 'Facial', 'Hair colour', 'Bridal makeup'] },
    coaching: { hi: 'Coaching', en: 'Coaching', wants: ['Admission', 'Fees', 'Demo class', 'Batch timing'] },
    other: { hi: 'Kuch aur', en: 'Something else', wants: ['Price', 'Booking', 'Delivery'] }
  };
  R.SOURCES = ['Instagram', 'Facebook', 'Google', 'WhatsApp', 'Phone call', 'Walk-in', 'Friend'];
  /* [with what they want, without it] */
  R.TEXT = {
    hi: {
      ask: { gym: 'Aap gym dekhne kis din aa sakte hain, subah ya shaam?', salon: 'Aap kis din aur kis time aana chahenge?', coaching: 'Aap kis din aakar baat kar sakte hain?', other: 'Aapko yeh kab tak chahiye?' },
      first: ['Namaste{name}, {who} Aapne {want} ke baare mein poocha tha.{rate} {ask}', 'Namaste{name}, {who} Aapne humse enquiry ki thi.{rate} {ask}'],
      second: ['Namaste{name}, {who} {want} ke baare mein koi sawaal ho to bataiye. Abhi zaroorat nahi hai to "no" likh dijiye, hum dobara message nahi karenge.', 'Namaste{name}, {who} Aapki enquiry ke baare mein koi sawaal ho to bataiye. Abhi zaroorat nahi hai to "no" likh dijiye, hum dobara message nahi karenge.'],
      last: ['Namaste{name}, {who} Yeh hamara aakhri message hai. Baad mein {want} ke liye baat karni ho to isi number par likh dijiye. Dhanyavaad.', 'Namaste{name}, {who} Yeh hamara aakhri message hai. Baad mein baat karni ho to isi number par likh dijiye. Dhanyavaad.'],
      check: ['Namaste{name}, {who} {want} ke baare mein aapne kya socha? Koi sawaal ho to bataiye.', 'Namaste{name}, {who} Aapne kya socha? Koi sawaal ho to bataiye.'],
      visit: ['Namaste{name}, {who} Aapka aana tay hai: {when}. Time badalna ho to bata dijiye.', 'Namaste{name}, {who} Aapka aana tay hai: {when}. Time badalna ho to bata dijiye.'],
      missed: ['Namaste{name}, {who} Aap us din aa nahi paaye, koi baat nahi. Ab kaunsa din theek rahega?', 'Namaste{name}, {who} Aap us din aa nahi paaye, koi baat nahi. Ab kaunsa din theek rahega?']
    },
    en: {
      ask: { gym: 'Which day can you come to see the gym, morning or evening?', salon: 'Which day and time would you like to come?', coaching: 'Which day can you come and talk to us?', other: 'When do you need it by?' },
      first: ['Hello{name}, {who} You asked us about {want}.{rate} {ask}', 'Hello{name}, {who} You sent us an enquiry.{rate} {ask}'],
      second: ['Hello{name}, {who} Do you have any questions about {want}? If you don\'t need it now, reply "no" and we won\'t message again.', 'Hello{name}, {who} Do you have any questions about your enquiry? If you don\'t need it now, reply "no" and we won\'t message again.'],
      last: ['Hello{name}, {who} This is our last message. If you want to talk about {want} later, just write to this number. Thank you.', 'Hello{name}, {who} This is our last message. If you want to talk later, just write to this number. Thank you.'],
      check: ['Hello{name}, {who} Have you decided about {want}? Tell us if you have any questions.', 'Hello{name}, {who} Have you decided? Tell us if you have any questions.'],
      visit: ['Hello{name}, {who} Your visit is set for {when}. Tell us if you want to change the time.', 'Hello{name}, {who} Your visit is set for {when}. Tell us if you want to change the time.'],
      missed: ['Hello{name}, {who} You couldn\'t come that day, no problem. Which day suits you now?', 'Hello{name}, {who} You couldn\'t come that day, no problem. Which day suits you now?']
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
