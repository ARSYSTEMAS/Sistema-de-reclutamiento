// import { ref, onMounted, onBeforeUnmount } from "vue";

// export function useBroadcastChannel(channelName) {
//   const receivedMessage = ref("");
//   const channel = new BroadcastChannel(channelName);

//   const sendMessage = (message) => {
//     channel.postMessage(message);
//   };

//   channel.onmessage = (event) => {
//     receivedMessage.value = event.data;
//   };

//   onBeforeUnmount(() => {

//     if (channel) {
//       channel.close();
//       console.log("cerrando el canal");
//     }
//   });

//   return {
//     receivedMessage,
//     sendMessage,
//   };
// }
import { ref, onMounted, onBeforeUnmount } from 'vue';

export function useBroadcastChannel(channelName) {
  const receivedMessage = ref('');
  let channel;

  const createChannel = () => {
    channel = new BroadcastChannel(channelName);

    channel.onmessage = (event) => {
      receivedMessage.value = event.data;
    };
  };

  const sendMessage = (message) => {
    if (channel) {
      channel.postMessage(message);
    }
  };

  onMounted(() => {
    createChannel();
    console.log('canal creado..')
  });

  onBeforeUnmount(() => {
    if (channel) {
      console.log('canal cerrado...')
      channel.close();
    }
  });

  return {
    receivedMessage,
    sendMessage
  };
}

