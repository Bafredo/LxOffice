export interface UserProfile {
  signedIn: boolean;
  name: string;
  email: string;
  avatarUrl?: string;
  provider?: 'google' | 'github' | 'lxoffice';
  storageUsed: string;
  storageTotal: string;
  connectedServices: {
    name: string;
    type: 'google' | 'github' | 'onedrive';
    status: 'connected' | 'available';
    lastSynced?: string;
  }[];
}

export interface CloudDocument {
  id: string;
  title: string;
  provider: 'google' | 'github' | 'lxoffice';
  lastModified: string;
  size: string;
  content: string;
}

const STORAGE_KEY = 'lxoffice_account_profile';

export const defaultProfile: UserProfile = {
  signedIn: false,
  name: 'Guest User',
  email: 'guest@lxoffice.local',
  storageUsed: '0 MB',
  storageTotal: '15 GB',
  connectedServices: [
    { name: 'Google Drive', type: 'google', status: 'available' },
    { name: 'GitHub Gists & Repos', type: 'github', status: 'available' },
    { name: 'Microsoft OneDrive', type: 'onedrive', status: 'available' },
  ],
};

export const sampleCloudDocuments: CloudDocument[] = [
  {
    id: 'cloud-doc-1',
    title: 'Q4 Strategic Operations Plan.docx',
    provider: 'google',
    lastModified: 'Yesterday at 3:45 PM',
    size: '42 KB',
    content: `
      <h1 style="color: #104a9b;">Q4 Strategic Operations Plan</h1>
      <p style="color: #666; font-size: 11pt;">Cloud Synced from Google Drive &bull; Author: Alex Morgan</p>
      <hr />
      <h2>Executive Summary</h2>
      <p>This document details our strategic milestones for Q4, emphasizing desktop engine performance, 1-to-1 Word fidelity, and synchronized cloud workspaces.</p>
      <ul>
        <li>Native high-speed pagination engine in Rust</li>
        <li>Full Word ribbon compliance and backstage management</li>
        <li>Zero-latency local typing with background cloud synchronization</li>
      </ul>
    `,
  },
  {
    id: 'cloud-doc-2',
    title: 'Project Architecture & Specs.md',
    provider: 'github',
    lastModified: 'Oct 17, 2026',
    size: '18 KB',
    content: `
      <h1>Project Architecture Specification</h1>
      <p>Synchronized from GitHub Repository <code>Bafredo/LxOffice</code></p>
      <h3>Core Modules</h3>
      <p>The system utilizes a dual-tier architecture: zero-latency ProseMirror editing surface with a multi-threaded background Rust engine for DOCX parsing and pagination.</p>
    `,
  },
  {
    id: 'cloud-doc-3',
    title: 'Executive Annual Budget Review.osdoc',
    provider: 'lxoffice',
    lastModified: 'Oct 15, 2026',
    size: '86 KB',
    content: `
      <h1 style="color: #185abd;">Executive Annual Budget Review</h1>
      <p>Confidential Financial Forecast &bull; LxOffice Cloud Secure Vault</p>
      <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
        <thead>
          <tr style="background: #f3f2f1;">
            <th style="border: 1px solid #d4d4d4; padding: 8px;">Department</th>
            <th style="border: 1px solid #d4d4d4; padding: 8px;">Allocated Budget</th>
            <th style="border: 1px solid #d4d4d4; padding: 8px;">Projected ROI</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border: 1px solid #d4d4d4; padding: 8px;">Core Engineering</td>
            <td style="border: 1px solid #d4d4d4; padding: 8px;">$1,450,000</td>
            <td style="border: 1px solid #d4d4d4; padding: 8px;">+185%</td>
          </tr>
          <tr>
            <td style="border: 1px solid #d4d4d4; padding: 8px;">Cloud Infrastructure</td>
            <td style="border: 1px solid #d4d4d4; padding: 8px;">$620,000</td>
            <td style="border: 1px solid #d4d4d4; padding: 8px;">+140%</td>
          </tr>
        </tbody>
      </table>
    `,
  },
];

export const getAccountProfile = (): UserProfile => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return defaultProfile;
};

export const saveAccountProfile = (profile: UserProfile): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {}
};

export const signInWithProvider = (provider: 'google' | 'github' | 'lxoffice'): UserProfile => {
  const providerNames = {
    google: { name: 'Alex Morgan', email: 'alex.morgan@gmail.com' },
    github: { name: 'AlexMorganDev', email: 'alex@github.com' },
    lxoffice: { name: 'Alex Morgan (Pro)', email: 'alex.m@lxoffice.cloud' },
  };

  const info = providerNames[provider];
  const updated: UserProfile = {
    signedIn: true,
    name: info.name,
    email: info.email,
    provider,
    storageUsed: '4.2 GB',
    storageTotal: '100 GB',
    connectedServices: [
      { name: 'Google Drive', type: 'google', status: provider === 'google' ? 'connected' : 'available', lastSynced: 'Just now' },
      { name: 'GitHub Gists & Repos', type: 'github', status: provider === 'github' ? 'connected' : 'available', lastSynced: 'Just now' },
      { name: 'Microsoft OneDrive', type: 'onedrive', status: 'available' },
    ],
  };

  saveAccountProfile(updated);
  return updated;
};

export const signOutAccount = (): UserProfile => {
  saveAccountProfile(defaultProfile);
  return defaultProfile;
};
