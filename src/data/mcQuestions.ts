import { MC_TOPIC_1 } from './mcTopic1';
import { MC_TOPIC_2 } from './mcTopic2';
import { MC_TOPIC_3 } from './mcTopic3';
import { MC_TOPIC_4 } from './mcTopic4';
import { MCQuestion } from '../types/geo';

export const MC_QUESTIONS: MCQuestion[] = [
  ...MC_TOPIC_1,
  ...MC_TOPIC_2,
  ...MC_TOPIC_3,
  ...MC_TOPIC_4
];
