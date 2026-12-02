import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Box } from 'styled-system/jsx';
import { surfaceCard } from 'styled-system/recipes';
import { EditableTextField } from '~/components/molecules/editable-text-field.tsx';
import type { EditableTextFieldProps } from '~/theme/editable-text-field-state.ts';

function CardShowcase(props: EditableTextFieldProps) {
  const [saved, setSaved] = React.useState(props.defaultValue ?? '');
  return (
    <Box
      className={surfaceCard({ size: 'md' })}
      css={{ maxWidth: 'breakpoint-sm' }}
    >
      <EditableTextField
        id={props.id}
        label={props.label}
        defaultValue={props.defaultValue}
        placeholder={props.placeholder}
        textVariant={props.textVariant}
        prefix={props.prefix}
        separator={props.separator}
        suffix={props.suffix}
        validationMode={props.validationMode}
        required={props.required}
        minLength={props.minLength}
        maxLength={props.maxLength}
        disabled={props.disabled}
        readOnly={props.readOnly}
        commitOnBlur={props.commitOnBlur}
        defaultEditing={props.defaultEditing}
        locale={props.locale}
        dataTestId={props.dataTestId}
        onChange={(full) => setSaved(full)}
      />
      <Box color="onSurfaceVariant" data-testid="story-committed-output">
        {saved}
      </Box>
    </Box>
  );
}

const meta = {
  title: 'Molecules/EditableTextField',
  component: EditableTextField,
  parameters: { layout: 'padded' },
  args: {
    label: 'Course Title',
    defaultValue: 'Material Design 3 Expressive',
    textVariant: 'headlineMedium',
    required: true,
  },
} satisfies Meta<typeof EditableTextField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const HeadlineInCard: Story = {
  render: (args) => <CardShowcase {...args} />,
};

export const EmailWithFixedDomain: Story = {
  args: {
    id: 'email-field',
    label: 'Academic Email',
    defaultValue: 'alice.martin',
    separator: '@',
    suffix: 'aptispace.fr',
    validationMode: 'email',
    textVariant: 'titleLarge',
    required: true,
    dataTestId: 'email-editable',
  },
  render: (args) => <CardShowcase {...args} />,
};

export const UrlSlugWithFixedPrefix: Story = {
  args: {
    id: 'slug-field',
    label: 'Course URL',
    defaultValue: 'react-patterns',
    prefix: 'https://aptispace.fr/',
    validationMode: 'slug',
    textVariant: 'bodyLarge',
    required: true,
    dataTestId: 'slug-editable',
  },
  render: (args) => <CardShowcase {...args} />,
};

export const FrenchCardValidation: Story = {
  args: {
    id: 'fr-field',
    label: 'Intitulé du module',
    defaultValue: 'Architecture fonctionnelle',
    textVariant: 'titleMedium',
    locale: 'fr',
    required: true,
    minLength: 4,
    maxLength: 40,
    dataTestId: 'fr-editable',
  },
  render: (args) => <CardShowcase {...args} />,
};

export const TypographyVariants: Story = {
  render: () => (
    <Box
      className={surfaceCard({ size: 'md' })}
      css={{ maxWidth: 'breakpoint-sm' }}
    >
      <EditableTextField
        id="var-display"
        label="Display Small"
        defaultValue="Expressive Display"
        textVariant="displaySmall"
        dataTestId="etf-display"
      />
      <EditableTextField
        id="var-headline"
        label="Headline Medium"
        defaultValue="Headline Section"
        textVariant="headlineMedium"
        dataTestId="etf-headline"
      />
      <EditableTextField
        id="var-title"
        label="Title Large"
        defaultValue="Card Title"
        textVariant="titleLarge"
        dataTestId="etf-title"
      />
      <EditableTextField
        id="var-body"
        label="Body Large"
        defaultValue="Readable inline body copy inside a card."
        textVariant="bodyLarge"
        dataTestId="etf-body"
      />
    </Box>
  ),
};
