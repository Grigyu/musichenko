export interface ContactVCardData {
  firstName: string;
  lastName: string;
  organization: string;
  title: string;
  email?: string;
  telegram?: string;
  url: string;
  address: {
    street: string;
    city: string;
    country: string;
  };
  note: string;
}

export function generateVCardString(data: ContactVCardData): string {
  const vcardLines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${data.lastName};${data.firstName};;;`,
    `FN:${data.firstName} ${data.lastName}`,
    `ORG:${data.organization}`,
    `TITLE:${data.title}`,
    data.email ? `EMAIL;TYPE=INTERNET,WORK:${data.email}` : '',
    data.telegram ? `X-SOCIALPROFILE;TYPE=telegram:https://t.me/${data.telegram.replace('@', '')}` : '',
    `URL:${data.url}`,
    `ADR;TYPE=WORK:;;${data.address.street};${data.address.city};;${data.address.country}`,
    `NOTE:${data.note}`,
    'END:VCARD',
  ].filter(Boolean);

  return vcardLines.join('\r\n');
}

export function downloadVCard(vcardString: string, filename = 'margarita_muzychenko.vcf'): void {
  if (typeof window === 'undefined') return;
  const blob = new Blob([vcardString], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
