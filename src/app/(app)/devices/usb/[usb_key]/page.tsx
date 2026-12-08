'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { label } from '@/lib/labels';
import { useMe } from '@/lib/me';
import { PageHead } from '@/lib/use-data';
import { usbId, usbKeyFromPath, usbKeyHasSerial } from '@/lib/usb';
import { UsbTable, useUsb } from '@/components/usb';

export default function UsbDevicePage() {
  // From the address, decoded once: a serial may hold "%" or "/", so the key is not read from already-decoded params.
  const key = usbKeyFromPath(usePathname());
  // An empty key would ask for every connection, so a bad address asks for nothing.
  if (!key) return <><p className="small"><Link href="/devices/usb?view=history">← USB devices</Link></p>
    <div className="card"><p>This USB device address is not valid. Open the device from the USB devices list.</p></div></>;
  return <UsbDevice usbKey={key} />;
}

function UsbDevice({ usbKey: key }: { usbKey: string }) {
  const me = useMe();
  const feed = useUsb({ usb_key: key }, me.tz);
  const d = feed.rows[0];
  const one = usbKeyHasSerial(key);
  const facts: [string, string][] = d ? [
    ['Name', d.name || 'Unnamed device'], ['Maker', d.manufacturer || 'Not reported'], ['Type', label('usbKind', d.kind)],
    ['Vendor ID', usbId(d.vendor_id) ?? 'None (not on USB)'], ['Product ID', usbId(d.product_id) ?? 'None (not on USB)'],
    ['Serial number', d.serial || 'None'],
  ] : [];

  return (
    <>
      <p className="small"><Link href="/devices/usb?view=history">← USB devices</Link></p>
      <PageHead title={d?.name || 'USB device'} sub={one ? 'Every time this USB device was connected, on which computer and by whom.'
        : 'Every time a device of this model was connected, on which computer and by whom.'} />
      {!one && <div className="notice info" role="note">This device reports no serial number, so WorkBeat can’t tell one unit from another. This page shows every device of this model, not one unit.</div>}
      {d && (
        <div className="card stack">
          <h2>{one ? 'This device' : 'This model'}</h2>
          <div className="tablewrap"><table><tbody>
            {facts.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td className={k.endsWith('ID') || k === 'Serial number' ? 'mono' : undefined}>{v}</td></tr>)}
          </tbody></table></div>
        </div>
      )}
      <div className="card stack">
        <h2>Connections</h2>
        <UsbTable feed={feed} tz={me.tz} device={false} empty="No connection of this USB device is on record for the people you can see." />
      </div>
    </>
  );
}
