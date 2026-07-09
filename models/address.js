import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema(
    {
        // 1. The Relationship: Who owns this address?
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User', // Links to your User model
        },
        // 2. The Address Data
        street: {
            type: String,
            required: [true, 'Please add a street address'],
        },
        city: {
            type: String,
            required: [true, 'Please add a city'],
        },
        state: {
            type: String,
            required: [true, 'Please add a state'],
        },
        zipCode: {
            type: String,
            required: [true, 'Please add a zip code'],
        },
        country: {
            type: String,
            required: [true, 'Please add a country'],
            default: 'India',
        },
        // 3. The Enterprise Feature: Soft Delete
        isDeleted: {
            type: Boolean,
            default: false, // By default, all new addresses are active and visible
        }
    },
    {
        timestamps: true,
    }
);

const Address = mongoose.model('Address', addressSchema);
export default Address;