import test from 'node:test';
import assert from 'node:assert/strict';
import { extractDocuments, examDocumentSpeech } from '../public/exam-documents.js';
import { lookupEducation } from '../public/catalog.js';

test('medical and university document sets remain exam and year specific', () => {
  const neet = lookupEducation('NEET UG');
  const cuet = lookupEducation('CUET UG');
  assert.match(extractDocuments(neet, 'documents for 2026').checklist.join(' '), /thumb impressions/);
  assert.doesNotMatch(extractDocuments(cuet, 'application documents').checklist.join(' '), /thumb impressions/);
  assert.equal(extractDocuments(neet, '2027 application documents'), neet);
  assert.equal(extractDocuments(neet, 'counselling documents'), neet);
});

test('Telangana engineering counselling never reuses its checklist for the exam form', () => {
  const exam = lookupEducation('TG EAPCET');
  assert.match(extractDocuments(exam, 'counselling documents').checklist.join(' '), /Rank Card|rank card/);
  assert.equal(extractDocuments(exam, 'exam registration documents'), exam);
  assert.equal(examDocumentSpeech().length, 3);
});
