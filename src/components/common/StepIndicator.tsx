import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {Colors, Spacing, Typography, BorderRadius} from '../../theme';

interface StepIndicatorProps {
  steps: string[];
  currentStep: number;
}

const StepIndicator: React.FC<StepIndicatorProps> = ({steps, currentStep}) => (
  <View style={styles.container}>
    {steps.map((step, index) => {
      const isCompleted = index < currentStep;
      const isActive = index === currentStep;
      return (
        <React.Fragment key={step}>
          <View style={styles.stepItem}>
            <View style={[styles.circle, isCompleted && styles.completed, isActive && styles.active]}>
              <Text style={[styles.circleText, (isCompleted || isActive) && styles.circleTextActive]}>
                {isCompleted ? '✓' : index + 1}
              </Text>
            </View>
            <Text style={[styles.label, isActive && styles.labelActive]} numberOfLines={1}>
              {step}
            </Text>
          </View>
          {index < steps.length - 1 && (
            <View style={[styles.line, isCompleted && styles.lineCompleted]} />
          )}
        </React.Fragment>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  container: {flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base},
  stepItem: {alignItems: 'center', flex: 0},
  circle: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.full,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  active: {borderColor: Colors.primary, backgroundColor: Colors.primary},
  completed: {borderColor: Colors.primary, backgroundColor: Colors.primary},
  circleText: {...Typography.caption, color: Colors.textTertiary, fontFamily: 'DMSans-Bold'},
  circleTextActive: {color: Colors.textInverse},
  label: {...Typography.caption, color: Colors.textTertiary, marginTop: 4, maxWidth: 60, textAlign: 'center'},
  labelActive: {color: Colors.primary, fontFamily: 'DMSans-Medium'},
  line: {flex: 1, height: 2, backgroundColor: Colors.border, marginBottom: Spacing.lg},
  lineCompleted: {backgroundColor: Colors.primary},
});

export default StepIndicator;
