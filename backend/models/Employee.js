import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema({
    employeeId: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
    },
    workEmail: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
    },
    workPassword: {
        type: String,
        required: true,
    },
    phone: {
        type: String,
        required: true,
    },
    gender: {
        type: String,
        enum: ['male', 'female', 'other'],
        required: true,
    },
    department: {
        type: String,
        required: true,
    },
    designation: {
        type: String,
        required: true,
    },
    salary: {
        type: Number,
        required: true,
    },
    salaryPeriod: {
        type: String,
        enum: ['monthly'],
        required: true,
    },
    joiningDate: {
        type: Date,
        required: true,
    },
    profilImage: {
        type: String,
        default: "",
    },
    bankName: {
        type: String,
        required: true,
    },
    accountNumber: {
        type: Number,
        required: true,
    },
    ifscCode: {
        type: String,
        required: true,
        uppercase: true,
    },
    accountStatus: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active', 
    },
},{ timestamps: true });

const Employee = mongoose.model('Employee', employeeSchema);
export default Employee;