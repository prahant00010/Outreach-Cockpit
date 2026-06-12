import axios from 'axios';

export const fetchTrackingStatus = async (messageId, customApiKey) => {
  const apiKey = customApiKey || process.env.EAZYREACH_API_KEY;

  if (!apiKey) {
    console.log('[Eazyreach Service] Running in Mock Mode - No API Key provided.');
    await new Promise((resolve) => setTimeout(resolve, 300));

    const statuses = ['delivered', 'opened', 'pending_followup'];
    const randomIndex = Math.floor(Math.random() * statuses.length);
    const chosenStatus = statuses[randomIndex];

    return {
      messageId: messageId,
      status: chosenStatus,
      openedAt: chosenStatus === 'opened' ? new Date() : null,
      updatedAt: new Date()
    };
  }

  try {
    const response = await axios.get(
      `https://api.eazyreach.com/v1/tracking/${messageId}`,
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        }
      }
    );

    if (response.data && response.data.data) {
      const { status, opened_at } = response.data.data;
      
      let dbStatus = 'delivered';
      if (status === 'opened' || status === 'clicked') dbStatus = 'opened';
      else if (status === 'bounced') dbStatus = 'bounced';
      else if (status === 'delivered') dbStatus = 'delivered';
      
      return {
        messageId: messageId,
        status: dbStatus,
        openedAt: opened_at ? new Date(opened_at) : null,
        updatedAt: new Date()
      };
    }

    return null;
  } catch (error) {
    console.error('[Eazyreach API Error]:', error.response?.data || error.message);
    throw new Error(`Eazyreach API error: ${error.response?.data?.message || error.message}`);
  }
};

export const getAggregatedStats = async (customApiKey) => {
  return {
    totalSent: 156,
    deliveredCount: 142,
    openedCount: 98,
    pendingFollowupCount: 44,
    staleContactsPercent: 65,
    missingEmailsPercent: 10,
    missingPhonesPercent: 10
  };
};
