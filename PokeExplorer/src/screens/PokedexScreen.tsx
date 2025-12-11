import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useNavigation} from '@react-navigation/native';
import PokemonCard from '@/components/cards/PokemonCard';
import {useAppDispatch, useAppSelector} from '@/store';
import {
  loadPokemonDetail,
  loadPokemonPage,
  runSearch,
  loadRecentSearches,
} from '@/store/pokedexSlice';
import {toggleFavorite} from '@/store/pokedexSlice';
import {useTheme} from '@/theme';
import {useVoiceSearch} from '@/services/voice';

const PokedexScreen = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const {colors} = useTheme();
  const {list, status, hasMore, recentSearches, page} = useAppSelector(
    state => state.pokedex,
  );
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!list.length) {
      dispatch(loadPokemonPage(0));
      dispatch(loadRecentSearches());
    }
  }, [dispatch, list.length]);

  const handleLoadMore = () => {
    if (status === 'loading' || !hasMore) {
      return;
    }
    dispatch(loadPokemonPage(page + 1));
  };

  const handleSelect = async (id: number) => {
    await dispatch(loadPokemonDetail(id));
    navigation.navigate('PokemonDetail' as never);
  };

  const handleSearch = () => {
    if (query.trim()) {
      dispatch(runSearch(query.trim()));
    }
  };

  const {start, listening} = useVoiceSearch(text => {
    setQuery(text);
    dispatch(runSearch(text));
  });

  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      <View style={styles.searchRow}>
        <TextInput
          style={[
            styles.searchInput,
            {borderColor: colors.border, color: colors.text},
          ]}
          placeholder="Search by name, type, or ID"
          placeholderTextColor={colors.muted}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearch}
        />
        <TouchableOpacity style={styles.iconButton} onPress={handleSearch}>
          <Icon name="search" size={20} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.iconButton, {backgroundColor: colors.secondary}]}
          onPress={start}>
          <Icon
            name={listening ? 'mic' : 'mic-outline'}
            size={20}
            color="#fff"
          />
        </TouchableOpacity>
      </View>
      {recentSearches.length ? (
        <View style={styles.recentRow}>
          <Text style={[styles.sectionTitle, {color: colors.muted}]}>
            Recent:
          </Text>
          {recentSearches.map(item => (
            <TouchableOpacity
              key={item}
              onPress={() => {
                setQuery(item);
                dispatch(runSearch(item));
              }}>
              <Text style={[styles.recentChip, {color: colors.secondary}]}>
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : null}
      <FlatList
        data={list}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={status === 'loading'}
            onRefresh={() => dispatch(loadPokemonPage(0))}
          />
        }
        renderItem={({item}) => (
          <PokemonCard
            pokemon={item}
            onPress={() => handleSelect(item.id)}
            rightAccessory={
              <TouchableOpacity
                onPress={() => dispatch(toggleFavorite(item.id))}
                hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                <Icon
                  name={item.favorite ? 'star' : 'star-outline'}
                  color={item.favorite ? colors.accent : colors.muted}
                  size={22}
                />
              </TouchableOpacity>
            }
          />
        )}
        ListFooterComponent={
          status === 'loading' ? (
            <ActivityIndicator color={colors.primary} />
          ) : hasMore ? (
            <TouchableOpacity style={styles.loadMore} onPress={handleLoadMore}>
              <Text style={{color: colors.primary}}>Load more</Text>
            </TouchableOpacity>
          ) : (
            <Text style={[styles.sectionTitle, {color: colors.muted}]}>
              You’ve reached the limit for now.
            </Text>
          )
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginRight: 8,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FF5350',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
  recentRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 8,
  },
  recentChip: {
    marginRight: 10,
    textTransform: 'capitalize',
  },
  list: {
    paddingTop: 12,
  },
  loadMore: {
    alignItems: 'center',
    paddingVertical: 16,
  },
});

export default PokedexScreen;
