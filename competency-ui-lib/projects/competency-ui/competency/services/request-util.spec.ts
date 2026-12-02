import { RequestUtil } from './request-util';

describe('RequestUtil', () => {
  it('should create an instance', () => {
    expect(new RequestUtil()).toBeTruthy();
  });

  describe('acquiredChannelColourCode', () => {
    const YELLOW = '#FFFBB0';
    const GREEN = '#A4DFCA';
    const BLUE = '#7cb5e6';
    const record = (acquiredChannel: string, competencyLevelId: string) => ({ acquiredChannel, competencyLevelId });
    const level = (details: any[], displayLevel: number): any =>
      new RequestUtil().acquiredChannelColourCode(details)
        .find((item: any) => item.displayLevel === displayLevel);

    ['course', 'Course'].forEach((channel) => {
      it(`shows "${channel}" over selfAssessment in either record order`, () => {
        const course = record(channel, '1');
        const self = record('selfAssessment', '1');

        expect(level([self, course], 1)).toEqual({ color: YELLOW, displayLevel: 1, selected: true });
        expect(level([course, self], 1)).toEqual({ color: YELLOW, displayLevel: 1, selected: true });
      });
    });

    it('keeps self-assessment-only levels', () => {
      expect(level([record('selfAssessment', '1')], 1)).toEqual({ color: GREEN, displayLevel: 1, selected: true });
    });

    it('applies course precedence only to the same level', () => {
      const details = [record('selfAssessment', '2'), record('course', '1')];

      expect(level(details, 1).color).toBe(YELLOW);
      expect(level(details, 2).color).toBe(GREEN);
    });

    it('leaves admin ordering unchanged', () => {
      expect(level([record('admin', '1'), record('course', '1')], 1).color).toBe(BLUE);
      expect(level([record('admin', '1'), record('selfAssessment', '1')], 1).color).toBe(BLUE);
    });
  });
});
