import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Image, Text, TextInput } from 'react-native';
import { useFocusEffect } from 'expo-router';
import type { useLiveModules } from '../api/liveModules';
import { GlassCard } from './Future';
import { Button } from './ui';
import { useTheme } from '../theme/ThemeProvider';
import { space } from '../theme/tokens';

type Modules = NonNullable<ReturnType<typeof useLiveModules>>;
type Packet = Parameters<Modules['ownerReviewPartialRefund']>[0];
const UUID = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;

function readPacket(raw: string): Packet {
  const { id, reservation_id, payment_id, evidence_document_id, amount_kgs,
    refunded_at, reason, external_refund_already_completed } = JSON.parse(raw);
  if (![id, reservation_id, payment_id, evidence_document_id].every(value => typeof value === 'string' && UUID.test(value)) ||
      !Number.isSafeInteger(amount_kgs) || amount_kgs <= 0 || amount_kgs > 2147483647 ||
      typeof reason !== 'string' || reason.trim().length < 8 || reason.length > 500 ||
      typeof refunded_at !== 'string' || !/(Z|[+-]\d{2}:\d{2})$/.test(refunded_at) ||
      !Number.isFinite(Date.parse(refunded_at)) || external_refund_already_completed !== true)
    throw new Error('Invalid handoff');
  return { id, reservation_id, payment_id, evidence_document_id, amount_kgs,
    refunded_at, reason, external_refund_already_completed: true };
}

export function OwnerRefundReview({ modules }: { modules: Modules }) {
  const { c } = useTheme();
  const [code, setCode] = useState('');
  const [document, setPreview] = useState<{ uri: string; packet: Packet; modules: Modules; ticket: number } | null>(null);
  const preview = document?.modules === modules ? document : null;
  const [loaded, setLoaded] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const sequence = useRef(0);
  const locked = useRef(false);
  const clear = useCallback(() => {
    sequence.current++;
    locked.current = false;
    setPreview(null);
    setLoaded(false);
    setConfirmed(false);
    setBusy(false);
    setStatus('');
    setError('');
  }, []);
  const reset = useCallback(() => { clear(); setCode(''); }, [clear]);
  useFocusEffect(useCallback(() => reset, [reset]));
  // Reset before paint when the authenticated module client changes.
  useLayoutEffect(() => reset, [modules, reset]);

  async function open() {
    clear();
    const ticket = sequence.current;
    let packet: Packet;
    try { packet = readPacket(code); }
    catch { setError('Некорректный код проверки.'); return; }
    setBusy(true);
    try {
      const uri = await modules.ownerRefundImage(packet.evidence_document_id);
      if (ticket === sequence.current) setPreview({ uri, packet, modules, ticket });
    } catch {
      if (ticket === sequence.current) setError('Изображение недоступно. Для проверки PDF используйте защищённый Web-интерфейс.');
    } finally {
      if (ticket === sequence.current) setBusy(false);
    }
  }

  async function approve() {
    if (!preview || !loaded || !confirmed || locked.current) return;
    const { packet } = preview;
    clear();
    const ticket = sequence.current;
    locked.current = true;
    setBusy(true);
    try {
      const remaining = await modules.ownerReviewPartialRefund(packet);
      if (ticket !== sequence.current) return;
      setCode('');
      setStatus('Запись подтверждена. Остаток: ' + remaining + ' KGS.');
    } catch {
      if (ticket === sequence.current)
        setError('Подтверждение не получено. Проверьте журнал перед повтором. Документ должен загрузить другой OWNER.');
    } finally {
      if (ticket === sequence.current) { locked.current = false; setBusy(false); }
    }
  }

  return <GlassCard style={{ gap: space.sm }}>
    <Text style={{ color: c.text }}>Независимая проверка частичного возврата · QA</Text>
    <TextInput accessibilityLabel="Код проверки" multiline value={code} editable={!busy} maxLength={2048}
      autoCorrect={false} autoCapitalize="none" style={{ color: c.text }}
      onChangeText={value => { clear(); setCode(value); }}/>
    <Button label="Открыть изображение" variant="secondary" disabled={!code.trim() || busy} onPress={open}/>
    {preview ? <>
      <Text style={{ color: c.text }}>{preview.packet.amount_kgs} KGS · {preview.packet.refunded_at}</Text>
      <Text style={{ color: c.text }}>{preview.packet.reason}</Text>
      <Image accessibilityLabel="Подтверждающий документ" source={{ uri: preview.uri }} resizeMode="contain"
        style={{ width: '100%', height: 320 }} onLoad={() => { if (preview.ticket === sequence.current) setLoaded(true); }}
        onError={() => {
          if (preview.ticket !== sequence.current) return;
          clear();
          setError('Не удалось показать изображение.');
        }}/>
      {loaded && !confirmed ? <Button label="Документ проверен, возврат выполнен вне платформы" onPress={() => setConfirmed(true)}/> : null}
      {loaded && confirmed ? <Button label="Зафиксировать подтверждение" onPress={approve}/> : null}
    </> : null}
    {error ? <Text accessibilityRole="alert" style={{ color: c.text }}>{error}</Text> : null}
    {status ? <Text accessibilityLiveRegion="polite" style={{ color: c.text }}>{status}</Text> : null}
  </GlassCard>;
}
