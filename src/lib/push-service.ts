import { supabase } from './supabase';

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '';
const SERVICE_WORKER_READY_TIMEOUT_MS = 8000;

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/\-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export async function subscribeUserToPush() {
  if (!('serviceWorker' in navigator)) {
    throw new Error('Service Workers are not supported in this browser');
  }

  if (!('PushManager' in window)) {
    throw new Error('Push notifications are not supported in this browser');
  }

  if (!window.isSecureContext) {
    throw new Error('Push notifications require HTTPS or localhost');
  }

  if (process.env.NODE_ENV === 'development') {
    throw new Error('Push notifications require a production build because the PWA service worker is disabled in development');
  }

  if (!VAPID_PUBLIC_KEY || VAPID_PUBLIC_KEY.includes('replace')) {
    throw new Error('Please configure a valid VAPID PUBLIC KEY in your .env file');
  }

  const registration = await waitForServiceWorkerReady();
  
  // Check for existing subscription
  const existingSub = await registration.pushManager.getSubscription();
  if (existingSub) {
    return existingSub;
  }

  // Create new subscription
  const subscribeOptions = {
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY.trim())
  };

  const subscription = await registration.pushManager.subscribe(subscribeOptions);
  return subscription;
}

export async function saveSubscriptionToSupabase(subscription: PushSubscription, userId: string) {
  const subJson = subscription.toJSON();
  
  const { error } = await supabase
    .from('push_subscriptions')
    .upsert({
      user_id: userId,
      endpoint: subJson.endpoint,
      p256dh: subJson.keys?.p256dh,
      auth: subJson.keys?.auth
    }, { onConflict: 'user_id, endpoint' });

  if (error) throw error;
}

export async function unsubscribeFromPush(userId?: string) {
  const registration = await waitForServiceWorkerReady();
  const subscription = await registration.pushManager.getSubscription();
  if (subscription) {
    const endpoint = subscription.endpoint;
    await subscription.unsubscribe();

    if (userId) {
      await supabase
        .from('push_subscriptions')
        .delete()
        .eq('user_id', userId)
        .eq('endpoint', endpoint);
    }
  }
}

function waitForServiceWorkerReady() {
  return Promise.race([
    navigator.serviceWorker.ready,
    new Promise<never>((_, reject) => {
      window.setTimeout(() => {
        reject(new Error('Service worker was not ready. Reload the app after installing the PWA service worker.'));
      }, SERVICE_WORKER_READY_TIMEOUT_MS);
    }),
  ]);
}
