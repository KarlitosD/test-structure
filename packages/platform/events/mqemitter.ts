import mqemitter from 'mqemitter';

export const eventBus = mqemitter();

export function emit (topic: string, data: unknown) {
  eventBus.emit({ topic, data });
}

export function on (topic: string, handler: (data: unknown) => void) {
  eventBus.on(topic, (msg, done) => {
    handler((msg as { data?: unknown }).data);
    done();
  });
}
