import mongoose from 'mongoose';

const outreachCampaignSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    serviceOffering: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const OutreachCampaign = mongoose.model('OutreachCampaign', outreachCampaignSchema);
export default OutreachCampaign;
